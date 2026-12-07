import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./database.types";

// No Next.js imports: scheduled jobs use this.

/**
 * When the learner last did something that counts for the streak (a
 * section, deck, quiz or exercise set), or undefined if never.
 */
export async function lastActivityAt(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<Date | undefined> {
  const [steps, quizzes, exercises] = await Promise.all([
    supabase
      .from("step_progress")
      .select("done_at")
      .eq("user_id", userId)
      .order("done_at", { ascending: false })
      .limit(1),
    supabase
      .from("quiz_attempts")
      .select("finished_at")
      .eq("user_id", userId)
      .order("finished_at", { ascending: false })
      .limit(1),
    supabase
      .from("topic_progress")
      .select("exercises_done_at")
      .eq("user_id", userId)
      .not("exercises_done_at", "is", null)
      .order("exercises_done_at", { ascending: false })
      .limit(1),
  ]);
  const times = [
    steps.data?.[0]?.done_at,
    quizzes.data?.[0]?.finished_at,
    exercises.data?.[0]?.exercises_done_at,
  ]
    .filter((t): t is string => Boolean(t))
    .map((t) => Date.parse(t));
  return times.length ? new Date(Math.max(...times)) : undefined;
}
