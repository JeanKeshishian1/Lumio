import { connection } from "next/server";

import { hasTopicFile, loadTopic } from "@/lib/content";
import { localDate, type LocalDate } from "@/lib/domain/dates";
import { mysteryScope, pickMystery } from "@/lib/domain/mystery";
import { isPlayable, type PlayableQuestion } from "@/lib/quiz/grade";
import { getTopicFacts } from "@/lib/supabase/progress";
import { DEFAULT_TIME_ZONE, timeZoneOf } from "@/lib/supabase/review";
import { createClient } from "@/lib/supabase/server";

export type MysteryToday = {
  date: LocalDate;
  /** The scope today's answer is saved under. */
  scope: string;
  /** Undefined until a topic has been learned. */
  question?: PlayableQuestion;
  /** Whether today's question was answered, and if it was right. */
  answered?: { passed: boolean };
};

/**
 * Today's mystery question (PLAN 3.14) for the signed-in learner: one
 * question from a topic they have learned (lesson read or quiz passed),
 * the same all day in their zone.
 */
export async function getMysteryToday(): Promise<MysteryToday> {
  await connection();
  const supabase = await createClient();
  const zone = supabase ? await timeZoneOf(supabase) : DEFAULT_TIME_ZONE;
  const date = localDate(new Date(), zone);
  const scope = mysteryScope(date);

  const [facts, attempt] = await Promise.all([
    getTopicFacts(),
    supabase
      ? supabase
          .from("quiz_attempts")
          .select("passed")
          .eq("kind", "quick")
          .eq("scope_id", scope)
          .order("finished_at", { ascending: true })
          .limit(1)
      : undefined,
  ]);
  const answered = attempt?.data?.[0]
    ? { passed: attempt.data[0].passed }
    : undefined;

  const learned = [...facts]
    .filter(
      ([id, f]) => (f.explanationRead || f.quizPassed) && hasTopicFile(id),
    )
    .map(([id]) => id);
  const topics = (await Promise.all(learned.map((id) => loadTopic(id)))).filter(
    (t) => t !== undefined,
  );
  const byId = new Map(
    topics.flatMap((topic) =>
      topic.questions
        .filter((q) => !q.retired && isPlayable(q))
        .map((q) => [q.id, q as PlayableQuestion]),
    ),
  );
  const id = pickMystery([...byId.keys()], date);
  return { date, scope, question: id ? byId.get(id) : undefined, answered };
}
