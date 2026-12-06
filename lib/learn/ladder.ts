import {
  getChapter,
  loadQuizBank,
  loadTopic,
  type Chapter,
  type QuizBank,
  type Topic,
} from "@/lib/content";
import { chapterLadder, type LadderStep } from "@/lib/domain/ladder";
import { getTopicFacts } from "@/lib/supabase/progress";
import { getLadderPassed } from "@/lib/supabase/quiz";

/**
 * A ladder quiz with everything needed to show or grade it: its bank, the
 * chapter, the topics it covers (with their files) and whether it's open
 * for the signed-in learner. Undefined for an ID that isn't a written bank
 * of a pair or chapter quiz.
 */
export async function getLadderQuiz(bankId: string): Promise<
  | {
      bank: QuizBank;
      chapter: Chapter;
      step: LadderStep;
      topics: Topic[];
    }
  | undefined
> {
  const chapterId = bankId.replace(/\.(pair[12]|chapter)$/, "");
  const chapter = chapterId !== bankId ? getChapter(chapterId) : undefined;
  if (!chapter) return undefined;
  const bank = await loadQuizBank(bankId);
  if (!bank || bank.kind === "exam") return undefined;

  const [facts, ladderPassed] = await Promise.all([
    getTopicFacts(),
    getLadderPassed(),
  ]);
  const topicIds = chapter.topics.map((t) => t.id);
  const step = chapterLadder(
    chapter.id,
    topicIds,
    new Set(topicIds.filter((id) => facts.get(id)?.quizPassed)),
    ladderPassed,
  ).find((s) => s.bankId === bankId);
  if (!step) return undefined;

  const topics = (
    await Promise.all(step.topicIds.map((id) => loadTopic(id)))
  ).filter((t) => t !== undefined);
  return { bank, chapter, step, topics };
}
