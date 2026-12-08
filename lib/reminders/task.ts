import type { SupabaseClient } from "@supabase/supabase-js";

import {
  SUBJECT_IDS,
  findQuestion,
  hasTopicFile,
  listTopics,
  loadTopic,
} from "@/lib/content";
import type { LocalDate } from "@/lib/domain/dates";
import { isPlayable } from "@/lib/quiz/grade";
import type { Database } from "@/lib/supabase/database.types";

// No Next.js imports: the reminder job runs this.

/** The one small thing a reminder points to (PLAN 3.5). */
export type ReminderTask =
  | { kind: "review"; itemId: string }
  | { kind: "topic"; itemId: string; topicTitle: string }
  | { kind: "none" };

/**
 * Picks a reminder's task when it's sent: a due review question first,
 * else a question from the next topic in one of the subjects, else none
 * (the reminder then just opens Today).
 */
export async function pickReminderTask(
  supabase: SupabaseClient<Database>,
  userId: string,
  today: LocalDate,
  random: () => number,
): Promise<ReminderTask> {
  const { data: due } = await supabase
    .from("review_items")
    .select("item_id")
    .eq("user_id", userId)
    .eq("kind", "question")
    .lte("due_on", today)
    .order("due_on", { ascending: true })
    .limit(5);
  for (const { item_id } of due ?? []) {
    const question = await findQuestion(item_id);
    if (question && !question.retired && isPlayable(question)) {
      return { kind: "review", itemId: item_id };
    }
  }

  const { data: done } = await supabase
    .from("topic_progress")
    .select("topic_id")
    .eq("user_id", userId)
    .not("completed_at", "is", null);
  const complete = new Set((done ?? []).map((row) => row.topic_id));
  const nextTopics = SUBJECT_IDS.flatMap((subject) => {
    const next = listTopics(subject).find(
      (entry) => hasTopicFile(entry.topic.id) && !complete.has(entry.topic.id),
    );
    return next ? [next.topic.id] : [];
  });
  if (nextTopics.length === 0) return { kind: "none" };
  const topic = await loadTopic(
    nextTopics[Math.floor(random() * nextTopics.length)],
  );
  const questions = (topic?.questions ?? [])
    .filter((q) => !q.retired)
    .filter(isPlayable);
  if (!topic || questions.length === 0) return { kind: "none" };
  return {
    kind: "topic",
    itemId: questions[Math.floor(random() * questions.length)].id,
    topicTitle: topic.title,
  };
}

/** The notification for a task. Friendly, never guilt-tripping. */
export function reminderMessage(
  task: ReminderTask,
  kind: "daily" | "saver",
): { title: string; body: string } {
  if (kind === "saver") {
    return {
      title: "One small step ✨",
      body:
        task.kind === "none"
          ? "A few minutes of Papatya keeps your streak glowing today."
          : "One quick question keeps your streak glowing today.",
    };
  }
  switch (task.kind) {
    case "review":
      return {
        title: "Quick review",
        body: "A question you missed before is back. Thirty seconds?",
      };
    case "topic":
      return {
        title: "A quick one from Papatya",
        body: `One question on ${task.topicTitle}.`,
      };
    case "none":
      return {
        title: "Papatya says hi",
        body: "Papatya is here whenever you're ready for a few minutes.",
      };
  }
}
