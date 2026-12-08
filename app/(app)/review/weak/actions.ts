"use server";

import { revalidatePath } from "next/cache";

import type { QuizOutcome } from "@/components/quiz/QuizRunner";
import { WEAK_SPOT_SCOPE, getWeakSpotRound } from "@/lib/learn/weakspots";
import { gradeSubmission } from "@/lib/quiz/submit";
import { saveQuizAttempt } from "@/lib/supabase/quiz";

/**
 * Today's weak-spot round is finished. Only today's questions can be
 * answered; grading happens again here. It is saved as a review, so right
 * answers move mistakes along their 1/3/7-day steps and new misses join
 * the notebook.
 */
export async function submitWeakSpots(
  submitted: unknown,
  startedAt: string,
): Promise<QuizOutcome> {
  const round = await getWeakSpotRound();
  const { graded, score, passed } = gradeSubmission(
    round.questions.map((q) => q.question),
    submitted,
  );
  await saveQuizAttempt({
    kind: "review",
    scopeId: WEAK_SPOT_SCOPE,
    answers: graded,
    score,
    passed,
    startedAt: Number.isNaN(Date.parse(startedAt)) ? undefined : startedAt,
  });
  revalidatePath("/review");
  revalidatePath("/");
  return { score, passed, completed: false };
}
