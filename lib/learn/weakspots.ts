import { connection } from "next/server";

import { getTopicEntry, loadTopic } from "@/lib/content";
import { localDate } from "@/lib/domain/dates";
import {
  daySeed,
  pickWeakSpots,
  topicAccuracy,
  weakTopics,
} from "@/lib/domain/weakspots";
import { isPlayable } from "@/lib/quiz/grade";
import { seededRandom } from "@/lib/quiz/draw";
import { getLastFinished, getRecentAnswers } from "@/lib/supabase/quiz";
import {
  DEFAULT_TIME_ZONE,
  getReviewItems,
  timeZoneOf,
} from "@/lib/supabase/review";
import { createClient } from "@/lib/supabase/server";

import { loadReviewQuestions, type ReviewQuestion } from "./review";

/** Weak-spot rounds are saved as review attempts with this scope. */
export const WEAK_SPOT_SCOPE = "weakspots";

export type WeakSpotRound = {
  questions: ReviewQuestion[];
  /** How many come from the mistakes notebook. */
  fromMistakes: number;
  /** The weak topics drawn from, weakest first. */
  topics: { topicId: string; title: string; score: number }[];
  /** Whether today's round is already done. */
  doneToday: boolean;
};

/**
 * Today's weak-spot round (PLAN 3.12): the same questions all day, drawn
 * from open mistakes and the lowest-scoring topics.
 */
export async function getWeakSpotRound(): Promise<WeakSpotRound> {
  await connection();
  const supabase = await createClient();
  const zone = supabase ? await timeZoneOf(supabase) : DEFAULT_TIME_ZONE;
  const today = localDate(new Date(), zone);

  const [items, answers, lastDone] = await Promise.all([
    getReviewItems(),
    getRecentAnswers(),
    getLastFinished("review", WEAK_SPOT_SCOPE),
  ]);

  const mistakes = items
    .filter((i) => i.kind === "question" && !i.masteredAt)
    .sort((a, b) => (a.dueOn ?? "").localeCompare(b.dueOn ?? ""))
    .map((i) => i.itemId);

  const weak = weakTopics(topicAccuracy(answers));
  const topics = await Promise.all(weak.map((w) => loadTopic(w.topicId)));
  const topicQuestions = topics.map((topic) =>
    (topic?.questions ?? [])
      .filter((q) => !q.retired && isPlayable(q))
      .map((q) => q.id),
  );

  const ids = pickWeakSpots({
    mistakes,
    topicQuestions,
    random: seededRandom(daySeed(today)),
  });
  const loaded = await loadReviewQuestions(ids);
  const questions = ids.flatMap((id) =>
    loaded.has(id) ? [loaded.get(id)!] : [],
  );
  const mistakeSet = new Set(mistakes);

  return {
    questions,
    fromMistakes: questions.filter((q) => mistakeSet.has(q.question.id)).length,
    topics: weak.map((w) => ({
      ...w,
      title: getTopicEntry(w.topicId)?.topic.title ?? w.topicId,
    })),
    doneToday:
      lastDone !== undefined && localDate(new Date(lastDone), zone) === today,
  };
}
