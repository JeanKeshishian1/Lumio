import { ladderQuizzes, type LadderQuiz } from "./progress";

/**
 * The quiz ladder of one chapter (docs/PLAN.md 3.2): which topics each
 * ladder quiz covers and whether it's open yet. A ladder quiz opens once
 * the topic quizzes of the topics it covers are passed.
 *
 * - chapter of 2: one chapter quiz over both topics (the pair quiz
 *   doubles as it);
 * - chapter of 3: pair1 over T1–T2, chapter quiz over T1–T3;
 * - chapter of 4: pair1 over T1–T2, pair2 over T3–T4, chapter over all.
 */
export type LadderStep = {
  quiz: LadderQuiz;
  /** Quiz bank ID, e.g. bio.botany.c01.pair1. */
  bankId: string;
  topicIds: string[];
  unlocked: boolean;
  passed: boolean;
};

export function chapterLadder(
  chapterId: string,
  topicIds: readonly string[],
  topicQuizPassed: ReadonlySet<string>,
  ladderPassed: ReadonlySet<string>,
): LadderStep[] {
  return ladderQuizzes(topicIds.length).map((quiz) => {
    const covered =
      quiz === "pair1"
        ? topicIds.slice(0, 2)
        : quiz === "pair2"
          ? topicIds.slice(2, 4)
          : [...topicIds];
    const bankId = `${chapterId}.${quiz}`;
    return {
      quiz,
      bankId,
      topicIds: covered,
      unlocked: covered.every((id) => topicQuizPassed.has(id)),
      passed: ladderPassed.has(bankId),
    };
  });
}

/** Questions a ladder quiz asks (PLAN 3.2: pair ~10, chapter ~15). */
export const LADDER_QUIZ_SIZE: Record<LadderQuiz, number> = {
  pair1: 10,
  pair2: 10,
  chapter: 15,
};
