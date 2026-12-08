import { connection } from "next/server";

import { localDate } from "@/lib/domain/dates";
import {
  afterReview,
  startReview,
  type ReviewKind,
  type ReviewState,
} from "@/lib/domain/review";

import type { Json } from "./database.types";
import { signedIn } from "./progress";
import { createClient } from "./server";

/** Used until the profile says otherwise (the learner is in Norway). */
export const DEFAULT_TIME_ZONE = "Europe/Oslo";

/** A review item as the Review screens use it. */
export type ReviewItem = ReviewState & {
  itemId: string;
  kind: ReviewKind;
  lastWrongGiven: Json | null;
  createdAt: string;
};

export type Supabase = Awaited<ReturnType<typeof signedIn>>["supabase"];

/** The learner's IANA zone, for learning days (CLAUDE.md, Time). */
export async function timeZoneOf(supabase: Supabase): Promise<string> {
  const { data } = await supabase
    .from("profile")
    .select("time_zone")
    .maybeSingle();
  return data?.time_zone ?? DEFAULT_TIME_ZONE;
}

/** The signed-in learner's IANA zone (the default when signed out). */
export async function learnerTimeZone(): Promise<string> {
  await connection();
  const supabase = await createClient();
  return supabase ? await timeZoneOf(supabase) : DEFAULT_TIME_ZONE;
}

/** Today in the signed-in learner's time zone. */
export async function learnerToday(): Promise<string> {
  return localDate(new Date(), await learnerTimeZone());
}

function toItem(row: {
  item_id: string;
  kind: string;
  step: number;
  due_on: string | null;
  mastered_at: string | null;
  last_result: boolean;
  last_wrong_given: Json | null;
  created_at: string;
}): ReviewItem {
  return {
    itemId: row.item_id,
    kind: row.kind === "flashcard" ? "flashcard" : "question",
    step: row.step,
    dueOn: row.due_on,
    masteredAt: row.mastered_at,
    lastResult: row.last_result,
    lastWrongGiven: row.last_wrong_given,
    createdAt: row.created_at,
  };
}

const COLUMNS =
  "item_id, kind, step, due_on, mastered_at, last_result, last_wrong_given, created_at";

/**
 * The signed-in learner's review items, optionally only those with the
 * given IDs. Empty when signed out or if loading fails.
 */
export async function getReviewItems(
  itemIds?: readonly string[],
): Promise<ReviewItem[]> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return [];
  let query = supabase.from("review_items").select(COLUMNS);
  if (itemIds) query = query.in("item_id", [...itemIds]);
  const { data, error } = await query;
  if (error) {
    console.error("Loading review items failed:", error.message);
    return [];
  }
  return data.map(toItem);
}

function toRow(
  userId: string,
  itemId: string,
  kind: ReviewKind,
  state: ReviewState,
  lastWrongGiven?: Json,
) {
  return {
    user_id: userId,
    item_id: itemId,
    kind,
    step: state.step,
    due_on: state.dueOn,
    mastered_at: state.masteredAt,
    last_result: state.lastResult,
    ...(lastWrongGiven === undefined
      ? {}
      : { last_wrong_given: lastWrongGiven }),
  };
}

/**
 * Moves review items along after a finished quiz (PLAN 3.4). On review,
 * every answer counts; anywhere else only mistakes do, each (re)starting
 * its question due the next day.
 */
export async function recordReviewAnswers(
  answers: readonly {
    questionId: string;
    given: NonNullable<Json>;
    correct: boolean;
  }[],
  onReview: boolean,
): Promise<void> {
  const counted = onReview ? answers : answers.filter((a) => !a.correct);
  if (counted.length === 0) return;
  const { supabase, userId } = await signedIn();
  const today = localDate(new Date(), await timeZoneOf(supabase));
  const prev = onReview
    ? new Map(
        (await getReviewItems(counted.map((a) => a.questionId))).map((i) => [
          i.itemId,
          i,
        ]),
      )
    : new Map<string, ReviewItem>();

  const rows = counted.flatMap((answer) => {
    const state = answer.correct
      ? afterReview(
          "question",
          prev.get(answer.questionId),
          true,
          today,
          new Date(),
        )
      : startReview(today);
    if (!state) return [];
    return [
      toRow(
        userId,
        answer.questionId,
        "question",
        state,
        // Every row sends the column, or a batch upsert would null it.
        answer.correct
          ? (prev.get(answer.questionId)?.lastWrongGiven ?? null)
          : answer.given,
      ),
    ];
  });
  if (rows.length === 0) return;
  const { error } = await supabase
    .from("review_items")
    .upsert(rows, { onConflict: "user_id,item_id" });
  if (error) throw new Error(`Saving review items failed: ${error.message}`);
}

/** A finished topic deck: its cards join review, due the next day. */
export async function addFlashcards(cardIds: readonly string[]): Promise<void> {
  if (cardIds.length === 0) return;
  const { supabase, userId } = await signedIn();
  const today = localDate(new Date(), await timeZoneOf(supabase));
  const { error } = await supabase.from("review_items").upsert(
    cardIds.map((id) =>
      toRow(userId, id, "flashcard", startReview(today, true)),
    ),
    { onConflict: "user_id,item_id", ignoreDuplicates: true },
  );
  if (error) throw new Error(`Saving flashcards failed: ${error.message}`);
}

/** Flashcards reviewed: "got it" first time moves a card on, else back to 1. */
export async function rateFlashcards(
  results: readonly { cardId: string; knew: boolean }[],
): Promise<void> {
  if (results.length === 0) return;
  const { supabase, userId } = await signedIn();
  const today = localDate(new Date(), await timeZoneOf(supabase));
  const prev = new Map(
    (await getReviewItems(results.map((r) => r.cardId))).map((i) => [
      i.itemId,
      i,
    ]),
  );
  const rows = results.flatMap(({ cardId, knew }) => {
    // Only cards already in review: a finished topic deck adds them.
    if (!prev.has(cardId)) return [];
    const state = afterReview(
      "flashcard",
      prev.get(cardId),
      knew,
      today,
      new Date(),
    );
    return state ? [toRow(userId, cardId, "flashcard", state)] : [];
  });
  if (rows.length === 0) return;
  const { error } = await supabase
    .from("review_items")
    .upsert(rows, { onConflict: "user_id,item_id" });
  if (error) throw new Error(`Saving flashcards failed: ${error.message}`);
}
