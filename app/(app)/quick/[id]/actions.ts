"use server";

import type { QuizOutcome } from "@/components/quiz/QuizRunner";
import { getQuickQuestion } from "@/lib/learn/quick";
import { gradeSubmission } from "@/lib/quiz/submit";
import { saveQuizAttempt } from "@/lib/supabase/quiz";
import { signedIn } from "@/lib/supabase/progress";

/**
 * A reminder's question was answered. Grades it again, saves it (it
 * counts for the streak; a review item moves along its schedule) and
 * marks the reminder done.
 */
export async function submitQuick(
  reminderId: string,
  submitted: unknown,
  startedAt: string,
): Promise<QuizOutcome> {
  const quick = await getQuickQuestion(reminderId);
  if (!quick) throw new Error("This reminder has no question.");
  const { graded, score, passed } = gradeSubmission(
    [quick.question],
    submitted,
  );
  await saveQuizAttempt({
    kind: quick.isReview ? "review" : "quick",
    scopeId: quick.question.id,
    answers: graded,
    score,
    passed,
    startedAt: Number.isNaN(Date.parse(startedAt)) ? undefined : startedAt,
  });
  const { supabase } = await signedIn();
  await supabase
    .from("reminders")
    .update({ done_at: new Date().toISOString() })
    .eq("id", reminderId)
    .is("done_at", null);
  return { score, passed, completed: false };
}
