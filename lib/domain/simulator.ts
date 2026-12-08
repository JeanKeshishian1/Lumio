/**
 * The exam simulator (docs/PLAN.md 3.12): a timed exam over every topic of a
 * subject, studied or not, with fresh questions each go and a report on the
 * chapters that went worst. Pure rules; lib/learn/simulator.ts loads the data.
 */

/** Questions in one go: about two from every chapter. */
export const SIMULATOR_SIZE = 60;

/** Time allowed: 1.5 minutes a question, like the mock exam. */
export const SIMULATOR_MINUTES = 90;

/** A chapter scoring below this is weak (the quizzes' pass mark). */
export const WEAK_CHAPTER_BELOW = 0.7;

/** Past goes listed on the simulator screen. */
export const SIMULATOR_HISTORY = 10;

/**
 * Attempts are saved as mock exams with this scope, so they stay apart from
 * the growing mock exam (scope = the subject ID) without a new attempt kind.
 */
export function simulatorScope(subjectId: string): string {
  return `${subjectId}.full`;
}

/** The topic a question belongs to: "bio.body.t04.q03" is "bio.body.t04". */
export function questionTopic(questionId: string): string {
  return questionId.replace(/\.q[0-9]+$/, "");
}

export type ReportChapter = {
  id: string;
  title: string;
  sectionTitle: string;
  topicIds: readonly string[];
};

export type ChapterResult = ReportChapter & {
  asked: number;
  right: number;
  /** right ÷ asked; undefined when the go asked nothing from it. */
  fraction: number | undefined;
  weak: boolean;
};

/**
 * How each chapter went in one go, weakest first (then in syllabus order).
 * Only answered questions count here; questions left when time ran out
 * aren't known by chapter.
 */
export function chapterResults(
  chapters: readonly ReportChapter[],
  answers: readonly { questionId: string; correct: boolean }[],
): ChapterResult[] {
  const byTopic = new Map<string, number>();
  chapters.forEach((chapter, i) => {
    for (const topic of chapter.topicIds) byTopic.set(topic, i);
  });
  const asked = chapters.map(() => 0);
  const right = chapters.map(() => 0);
  for (const answer of answers) {
    const i = byTopic.get(questionTopic(answer.questionId));
    if (i === undefined) continue;
    asked[i] += 1;
    if (answer.correct) right[i] += 1;
  }
  const results = chapters.map((chapter, i): ChapterResult => {
    const fraction = asked[i] > 0 ? right[i] / asked[i] : undefined;
    return {
      ...chapter,
      asked: asked[i],
      right: right[i],
      fraction,
      weak: fraction !== undefined && fraction < WEAK_CHAPTER_BELOW,
    };
  });
  // Array sort is stable, so ties keep syllabus order.
  return results.sort(
    (a, b) => (a.fraction ?? Infinity) - (b.fraction ?? Infinity),
  );
}

/** Whole minutes a go took, capped at the time allowed. */
export function minutesUsed(
  startedAt: string | null,
  finishedAt: string,
): number | undefined {
  if (!startedAt) return undefined;
  const ms = Date.parse(finishedAt) - Date.parse(startedAt);
  if (!Number.isFinite(ms) || ms < 0) return undefined;
  return Math.min(SIMULATOR_MINUTES, Math.max(1, Math.round(ms / 60_000)));
}
