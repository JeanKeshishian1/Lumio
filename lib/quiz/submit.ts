import type { Question } from "@/lib/content";

import { isPass, score } from "./draw";
import { grade, isPlayable } from "./grade";
import { SubmittedAnswersSchema } from "./given";

/**
 * Grades answers sent from the browser against the questions the quiz
 * could have asked. Throws on anything that doesn't fit: an unknown or
 * retired question, a question answered twice, or a malformed answer.
 */
export function gradeSubmission(
  questions: readonly Question[],
  submitted: unknown,
) {
  const answers = SubmittedAnswersSchema.parse(submitted);
  const byId = new Map(questions.map((q) => [q.id, q]));
  const graded = answers.map(({ questionId, given }) => {
    const question = byId.get(questionId);
    if (!question || question.retired || !isPlayable(question)) {
      throw new Error("Unknown question.");
    }
    return { questionId, given, correct: grade(question, given).correct };
  });
  if (new Set(graded.map((a) => a.questionId)).size !== graded.length) {
    throw new Error("A question was answered twice.");
  }
  const fraction = score(graded.map((a) => a.correct));
  return { graded, score: fraction, passed: isPass(fraction) };
}
