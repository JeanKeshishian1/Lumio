/**
 * Progress math (docs/PLAN.md 3.1, 3.2 and 5.2). Pure: callers pass in what
 * the learner has done, and get fractions from 0 to 1 back. Nothing here is
 * stored; percentages are always computed from the facts.
 */

/** What the learner has done in one topic. */
export type TopicFacts = {
  explanationRead: boolean;
  exercisesDone: boolean;
  quizPassed: boolean;
};

/** The steps of a topic: exercises only for calculation topics (3.1). */
export function topicSteps(hasCalculations: boolean): (keyof TopicFacts)[] {
  return hasCalculations
    ? ["explanationRead", "exercisesDone", "quizPassed"]
    : ["explanationRead", "quizPassed"];
}

/** Share of a topic's steps that are done. */
export function topicFraction(
  facts: TopicFacts | undefined,
  hasCalculations: boolean,
): number {
  const steps = topicSteps(hasCalculations);
  if (!facts) return 0;
  return steps.filter((step) => facts[step]).length / steps.length;
}

/** A topic is complete when every one of its steps is done. */
export function isTopicComplete(
  facts: TopicFacts | undefined,
  hasCalculations: boolean,
): boolean {
  return topicFraction(facts, hasCalculations) === 1;
}

export type LadderQuiz = "pair1" | "pair2" | "chapter";

/**
 * The ladder quizzes of a chapter (3.2): a chapter of 2 has only its chapter
 * quiz (the pair quiz doubles as it), a chapter of 3 a pair quiz and a
 * chapter quiz, a chapter of 4 two pair quizzes and a chapter quiz.
 */
export function ladderQuizzes(topicCount: number): LadderQuiz[] {
  if (topicCount <= 2) return ["chapter"];
  if (topicCount === 3) return ["pair1", "chapter"];
  return ["pair1", "pair2", "chapter"];
}

/**
 * A chapter: its topics' fractions plus one extra step per ladder quiz.
 * `ladderPassed` says which of the chapter's ladder quizzes are passed.
 */
export function chapterFraction(
  topicFractions: number[],
  ladderPassed: boolean[],
): number {
  const steps = topicFractions.length + ladderPassed.length;
  if (steps === 0) return 0;
  const done =
    sum(topicFractions) + ladderPassed.filter((passed) => passed).length;
  return done / steps;
}

/** A chapter is complete when all its topics and ladder quizzes are. */
export function isChapterComplete(
  topicsComplete: boolean[],
  ladderPassed: boolean[],
): boolean {
  return [...topicsComplete, ...ladderPassed].every(Boolean);
}

/** A part of a bigger whole: its fraction, weighted by its topic count. */
export type Weighted = { fraction: number; topics: number };

/**
 * A section: its chapters weighted by how many topics they hold, plus one
 * extra step, worth one topic, for the section exam.
 */
export function sectionFraction(
  chapters: Weighted[],
  examPassed: boolean,
): number {
  const topics = sum(chapters.map((c) => c.topics));
  const done = sum(chapters.map((c) => c.fraction * c.topics));
  return (done + (examPassed ? 1 : 0)) / (topics + 1);
}

/**
 * A subject: its sections weighted by topic count, so a 2-topic section
 * counts less than a 59-topic one. Mock exams are practice, not a step.
 */
export function subjectFraction(sections: Weighted[]): number {
  const topics = sum(sections.map((s) => s.topics));
  if (topics === 0) return 0;
  return sum(sections.map((s) => s.fraction * s.topics)) / topics;
}

/** A fraction as a whole percentage for display, never rounding up to 100. */
export function toPercent(fraction: number): number {
  const percent = Math.round(Math.min(1, Math.max(0, fraction)) * 100);
  return percent === 100 && fraction < 1 ? 99 : percent;
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
