/**
 * XP and levels (docs/PLAN.md 3.7). XP is worked out from what the
 * learner has done, never stored as a running total, so it can't drift or
 * be counted twice.
 */
import { MYSTERY_BONUS_XP } from "./mystery";

export const XP = {
  sectionRead: 5,
  correctAnswer: 10,
  topicCompleted: 20,
  chapterQuizPassed: 50,
  sectionExamPassed: 100,
  reviewCleared: 5,
  pomodoro: 15,
  /** A daily mystery question right on the first try (PLAN 3.14). */
  mysteryBonus: MYSTERY_BONUS_XP,
} as const;

export type XpCounts = {
  sectionsRead: number;
  /** Correct answers in quizzes and exams (not review sessions). */
  correctAnswers: number;
  topicsCompleted: number;
  /** Distinct chapter quizzes passed (passing again earns nothing). */
  chapterQuizzesPassed: number;
  /** Distinct section exams passed. */
  sectionExamsPassed: number;
  /** Correct answers in review sessions. */
  reviewsCleared: number;
  pomodoros: number;
  /** Days whose mystery question was right on the first try. */
  mysteryBonuses?: number;
};

export function totalXp(c: XpCounts): number {
  return (
    c.sectionsRead * XP.sectionRead +
    c.correctAnswers * XP.correctAnswer +
    c.topicsCompleted * XP.topicCompleted +
    c.chapterQuizzesPassed * XP.chapterQuizPassed +
    c.sectionExamsPassed * XP.sectionExamPassed +
    c.reviewsCleared * XP.reviewCleared +
    c.pomodoros * XP.pomodoro +
    (c.mysteryBonuses ?? 0) * XP.mysteryBonus
  );
}

/**
 * Total XP needed to reach `level`. Everyone starts at level 1 with 0 XP;
 * level n + 1 needs round(100 × n^1.5): 100, 283, 520, 800, …
 */
export function xpForLevel(level: number): number {
  return level <= 1 ? 0 : Math.round(100 * (level - 1) ** 1.5);
}

export type Level = {
  level: number;
  /** XP earned inside this level, and the XP the level spans. */
  into: number;
  span: number;
};

export function levelFor(xp: number): Level {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level += 1;
  const floor = xpForLevel(level);
  return { level, into: xp - floor, span: xpForLevel(level + 1) - floor };
}
