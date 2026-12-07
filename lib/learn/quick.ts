import { connection } from "next/server";

import { findQuestion, getTopicEntry } from "@/lib/content";
import { isPlayable, type PlayableQuestion } from "@/lib/quiz/grade";
import { createClient } from "@/lib/supabase/server";

/**
 * A reminder's quick question (PLAN 3.5), for the signed-in learner.
 * Undefined when it isn't theirs, or points to no question.
 */
export async function getQuickQuestion(reminderId: string): Promise<
  | {
      reminderId: string;
      question: PlayableQuestion;
      done: boolean;
      /** Where it comes from, e.g. the topic's title. */
      from: string | undefined;
      /** Whether it was a review item (it then moves along its schedule). */
      isReview: boolean;
    }
  | undefined
> {
  await connection();
  if (!/^[0-9a-f-]{36}$/.test(reminderId)) return undefined;
  const supabase = await createClient();
  if (!supabase) return undefined;
  const { data } = await supabase
    .from("reminders")
    .select("id, item_id, done_at")
    .eq("id", reminderId)
    .maybeSingle();
  if (!data?.item_id) return undefined;
  const question = await findQuestion(data.item_id);
  if (!question || question.retired || !isPlayable(question)) return undefined;
  const { count } = await supabase
    .from("review_items")
    .select("item_id", { count: "exact", head: true })
    .eq("item_id", data.item_id)
    .is("mastered_at", null);
  const topicId = data.item_id.split(".").slice(0, 3).join(".");
  return {
    reminderId: data.id,
    question,
    done: data.done_at !== null,
    from: getTopicEntry(topicId)?.topic.title,
    isReview: (count ?? 0) > 0,
  };
}
