/**
 * Section exams and mock exams (docs/PLAN.md 3.2).
 *
 * A section exam opens once every chapter of its section is complete. A
 * mock exam is timed practice over a whole subject; until the learner has
 * passed every topic quiz it covers the topics whose quizzes are passed,
 * so it never asks about something not studied yet.
 */

/** Questions in a section exam (PLAN 3.2: ~25). */
export const SECTION_EXAM_SIZE = 25;

/** Questions in a mock exam (PLAN 3.2: ~40). */
export const MOCK_EXAM_SIZE = 40;

/** Time allowed for a mock exam: 1.5 minutes a question. */
export const MOCK_EXAM_MINUTES = 60;

/** Topic quizzes to pass before a mock exam has enough to draw from. */
export const MOCK_EXAM_MIN_TOPICS = 3;

/** Share of an exam drawn from questions the learner last got wrong. */
export const MISTAKE_SHARE = 0.4;

export function isSectionExamUnlocked(
  chaptersComplete: readonly boolean[],
): boolean {
  return chaptersComplete.length > 0 && chaptersComplete.every(Boolean);
}

export function isMockExamOpen(topicQuizzesPassed: number): boolean {
  return topicQuizzesPassed >= MOCK_EXAM_MIN_TOPICS;
}

/**
 * Score of a timed exam: questions left unanswered when time ran out
 * count as wrong. `asked` is how many the exam had, never fewer than were
 * answered and never more than an exam can hold.
 */
export function timedScore(
  correct: number,
  answered: number,
  asked: number,
  maxSize: number,
): number {
  const total = Math.min(
    Math.max(asked, answered),
    Math.max(maxSize, answered),
  );
  return total === 0 ? 0 : correct / total;
}

/** Milliseconds left in a timed exam started at `startedAt`. */
export function timeLeftMs(
  startedAt: number,
  now: number,
  minutes: number,
): number {
  return Math.max(0, startedAt + minutes * 60_000 - now);
}
