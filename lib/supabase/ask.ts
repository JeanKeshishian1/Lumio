import { localDate } from "@/lib/domain/dates";

import { signedIn } from "./progress";
import { timeZoneOf } from "./review";

/**
 * Ask Papatya's daily count (PLAN 3.12): questions the signed-in learner
 * asked today, in their zone. Undefined if it can't be read, so the caller
 * can refuse rather than risk going over the free tier.
 */
export async function askedToday(): Promise<
  { count: number; today: string } | undefined
> {
  const { supabase } = await signedIn();
  const today = localDate(new Date(), await timeZoneOf(supabase));
  const { count, error } = await supabase
    .from("ask_log")
    .select("id", { count: "exact", head: true })
    .eq("local_date", today);
  if (error) {
    console.error("Loading Ask Papatya's count failed:", error.message);
    return undefined;
  }
  return { count: count ?? 0, today };
}

/** Records one question (only the topic and the day, not the words). */
export async function logQuestion(
  topicId: string,
  today: string,
): Promise<boolean> {
  const { supabase, userId } = await signedIn();
  const { error } = await supabase
    .from("ask_log")
    .insert({ user_id: userId, topic_id: topicId, local_date: today });
  if (error)
    console.error("Saving an Ask Papatya question failed:", error.message);
  return !error;
}
