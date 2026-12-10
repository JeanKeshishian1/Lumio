"use server";

import { revalidatePath } from "next/cache";

import type { QuizOutcome } from "@/components/quiz/QuizRunner";
import { getMysteryToday } from "@/lib/learn/mystery";
import { gradeSubmission } from "@/lib/quiz/submit";
import { saveQuizAttempt } from "@/lib/supabase/quiz";

/**
 * Today's mystery question was answered (PLAN 3.14). One go a day: a
 * second answer is refused. It is graded again here and saved as a quick
 * attempt under the day's scope; a right answer earns the bonus XP, a
 * wrong one joins the mistakes notebook like any miss.
 */
export async function submitMystery(
  submitted: unknown,
  startedAt: string,
): Promise<QuizOutcome> {
  const today = await getMysteryToday();
  if (!today.question) throw new Error("No mystery question today.");
  if (today.answered) throw new Error("Today's mystery is already answered.");
  const { graded, score, passed } = gradeSubmission(
    [today.question],
    submitted,
  );
  await saveQuizAttempt({
    kind: "quick",
    scopeId: today.scope,
    answers: graded,
    score,
    passed,
    startedAt: Number.isNaN(Date.parse(startedAt)) ? undefined : startedAt,
  });
  revalidatePath("/");
  return { score, passed, completed: false };
}
