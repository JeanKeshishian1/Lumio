import { connection } from "next/server";

import { getSection } from "@/lib/content";
import {
  activityByDay,
  mistakesBySection,
  type DayActivity,
  type SectionMistakes,
} from "@/lib/domain/activity";
import { addDays, localDate } from "@/lib/domain/dates";
import { timeZoneOf } from "@/lib/supabase/review";
import { createClient } from "@/lib/supabase/server";

/** Days shown in the activity chart. */
export const ACTIVITY_DAYS = 14;

export type ProgressOverview = {
  activity: DayActivity[];
  mistakes: (SectionMistakes & { title: string; subjectId: string })[];
};

/**
 * The Progress screen's charts (PLAN 3.9): things done per day lately
 * (explanation sections, flashcard rounds, exercise sets, quizzes and
 * reviews, focus sessions) and missed questions per section.
 */
export async function getProgressOverview(
  now = new Date(),
): Promise<ProgressOverview | undefined> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return undefined;
  const zone = await timeZoneOf(supabase);
  const today = localDate(now, zone);
  // A day of margin so every local day in the range is complete.
  const since = `${addDays(today, -ACTIVITY_DAYS)}T00:00:00Z`;

  const [steps, exercises, quizzes, focus, items] = await Promise.all([
    supabase.from("step_progress").select("done_at").gte("done_at", since),
    supabase
      .from("topic_progress")
      .select("exercises_done_at")
      .gte("exercises_done_at", since),
    supabase
      .from("quiz_attempts")
      .select("finished_at")
      .gte("finished_at", since),
    supabase
      .from("pomodoro_sessions")
      .select("finished_at")
      .gte("finished_at", since),
    supabase
      .from("review_items")
      .select("item_id, mastered_at")
      .eq("kind", "question"),
  ]);
  const error =
    steps.error ??
    exercises.error ??
    quizzes.error ??
    focus.error ??
    items.error;
  if (error) {
    console.error("Loading progress failed:", error.message);
    return undefined;
  }

  const instants = [
    ...(steps.data ?? []).map((r) => r.done_at),
    ...(exercises.data ?? []).flatMap((r) =>
      r.exercises_done_at ? [r.exercises_done_at] : [],
    ),
    ...(quizzes.data ?? []).map((r) => r.finished_at),
    ...(focus.data ?? []).map((r) => r.finished_at),
  ];
  return {
    activity: activityByDay(instants, zone, today, ACTIVITY_DAYS),
    mistakes: mistakesBySection(
      (items.data ?? []).map((i) => ({
        itemId: i.item_id,
        mastered: i.mastered_at !== null,
      })),
    ).map((entry) => ({
      ...entry,
      title: getSection(entry.sectionId)?.title ?? entry.sectionId,
      subjectId: entry.sectionId.split(".")[0],
    })),
  };
}
