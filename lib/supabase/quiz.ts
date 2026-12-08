import { connection } from "next/server";

import { lastAnsweredWrong, type AnswerRecord } from "@/lib/domain/mistakes";

import type { Json } from "./database.types";
import { signedIn } from "./progress";
import { recordReviewAnswers } from "./review";
import { createClient } from "./server";

export type GradedAnswer = {
  questionId: string;
  given: NonNullable<Json>;
  correct: boolean;
};

/**
 * Saves a finished quiz and its answers for the signed-in learner, then
 * moves spaced review along (mistakes anywhere, every answer on review).
 */
export async function saveQuizAttempt(attempt: {
  kind: AttemptKind;
  scopeId: string;
  answers: GradedAnswer[];
  score: number;
  passed: boolean;
  startedAt?: string;
}): Promise<void> {
  const { supabase, userId } = await signedIn();
  const { data, error } = await supabase
    .from("quiz_attempts")
    .insert({
      user_id: userId,
      kind: attempt.kind,
      scope_id: attempt.scopeId,
      question_count: attempt.answers.length,
      correct_count: attempt.answers.filter((a) => a.correct).length,
      score: attempt.score,
      passed: attempt.passed,
      started_at: attempt.startedAt ?? null,
    })
    .select("id")
    .single();
  if (error) throw new Error(`Saving the quiz failed: ${error.message}`);

  const answers = await supabase.from("quiz_answers").insert(
    attempt.answers.map((answer) => ({
      attempt_id: data.id,
      user_id: userId,
      question_id: answer.questionId,
      given: answer.given,
      correct: answer.correct,
    })),
  );
  if (answers.error) {
    throw new Error(`Saving the answers failed: ${answers.error.message}`);
  }
  await recordReviewAnswers(attempt.answers, attempt.kind === "review");
}

export type AttemptKind =
  "topic" | "pair" | "chapter" | "section" | "mock" | "quick" | "review";

/** Scopes (bank, section or subject IDs) of the quizzes passed, by kind. */
async function getPassedScopes(kinds: AttemptKind[]): Promise<Set<string>> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return new Set();
  const { data, error } = await supabase
    .from("quiz_attempts")
    .select("scope_id")
    .in("kind", kinds)
    .eq("passed", true);
  if (error) {
    console.error("Loading passed quizzes failed:", error.message);
    return new Set();
  }
  return new Set(data.map((row) => row.scope_id));
}

/** Ladder quiz banks (pair and chapter) the learner has passed. */
export function getLadderPassed(): Promise<Set<string>> {
  return getPassedScopes(["pair", "chapter"]);
}

/** Sections whose exam the learner has passed. */
export function getSectionExamsPassed(): Promise<Set<string>> {
  return getPassedScopes(["section"]);
}

/**
 * The learner's most recent answers, newest first, up to 1,000 (the API's
 * page size), which is plenty to judge mistakes and weak topics.
 */
export async function getRecentAnswers(): Promise<AnswerRecord[]> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("quiz_answers")
    .select("question_id, correct, answered_at")
    .order("answered_at", { ascending: false })
    .limit(1000);
  if (error) {
    console.error("Loading past answers failed:", error.message);
    return [];
  }
  return data.map((row) => ({
    questionId: row.question_id,
    correct: row.correct,
    answeredAt: row.answered_at,
  }));
}

/** Questions the learner last answered wrong, anywhere. */
export async function getLastWrong(): Promise<Set<string>> {
  return lastAnsweredWrong(await getRecentAnswers());
}

/** When the learner last finished a quiz of this kind and scope, if ever. */
export async function getLastFinished(
  kind: AttemptKind,
  scopeId: string,
): Promise<string | undefined> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return undefined;
  const { data, error } = await supabase
    .from("quiz_attempts")
    .select("finished_at")
    .eq("kind", kind)
    .eq("scope_id", scopeId)
    .order("finished_at", { ascending: false })
    .limit(1);
  if (error) {
    console.error("Loading quiz attempts failed:", error.message);
    return undefined;
  }
  return data[0]?.finished_at;
}
