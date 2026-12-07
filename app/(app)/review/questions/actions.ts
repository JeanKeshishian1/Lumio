"use server";

import type { QuizOutcome } from "@/components/quiz/QuizRunner";
import { loadReviewQuestions } from "@/lib/learn/review";
import { readScope } from "@/lib/learn/scope";
import { gradeSubmission } from "@/lib/quiz/submit";
import { saveQuizAttempt } from "@/lib/supabase/quiz";
import { getReviewItems } from "@/lib/supabase/review";

/**
 * A review session is finished. Only the learner's own review questions
 * can be answered; grading happens again here, and saving moves each item
 * along its 1/3/7-day schedule (PLAN 3.4).
 */
export async function submitReview(
  rawScope: unknown,
  submitted: unknown,
  startedAt: string,
): Promise<QuizOutcome> {
  const items = await getReviewItems();
  const questions = await loadReviewQuestions(
    items.filter((i) => i.kind === "question").map((i) => i.itemId),
  );
  const { graded, score, passed } = gradeSubmission(
    [...questions.values()].map((q) => q.question),
    submitted,
  );
  await saveQuizAttempt({
    kind: "review",
    scopeId: readScope(rawScope) ?? "review",
    answers: graded,
    score,
    passed,
    startedAt: Number.isNaN(Date.parse(startedAt)) ? undefined : startedAt,
  });
  return { score, passed, completed: false };
}
