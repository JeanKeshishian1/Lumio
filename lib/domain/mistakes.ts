/**
 * Questions the learner last answered wrong. Section and mock exams lean
 * on these (PLAN 3.2: "weighted to past mistakes"); answering a question
 * right later, in any quiz, drops it from the set.
 */
export type AnswerRecord = {
  questionId: string;
  correct: boolean;
  /** When it was answered, as an ISO instant. */
  answeredAt: string;
};

export function lastAnsweredWrong(
  answers: readonly AnswerRecord[],
): Set<string> {
  const latest = new Map<string, AnswerRecord>();
  for (const answer of answers) {
    const seen = latest.get(answer.questionId);
    if (!seen || Date.parse(answer.answeredAt) >= Date.parse(seen.answeredAt)) {
      latest.set(answer.questionId, answer);
    }
  }
  return new Set(
    [...latest.values()].filter((a) => !a.correct).map((a) => a.questionId),
  );
}
