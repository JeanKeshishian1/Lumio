"use server";

import { revalidatePath } from "next/cache";

import { getLadderQuiz } from "@/lib/learn/ladder";
import { gradeSubmission } from "@/lib/quiz/submit";
import { saveQuizAttempt } from "@/lib/supabase/quiz";

export type LadderResult = {
  score: number;
  passed: boolean;
  completed: boolean;
};

/**
 * A pair or chapter quiz is finished. Checks it's open for the learner,
 * grades the answers again against the bank and its topics' questions,
 * and saves the attempt; a pass counts toward the chapter (PLAN 3.2).
 */
export async function submitLadderQuiz(
  bankId: string,
  submitted: unknown,
  startedAt: string,
): Promise<LadderResult> {
  const quiz = await getLadderQuiz(bankId);
  if (!quiz || !quiz.step.unlocked) throw new Error("This quiz isn't open.");

  const questions = [
    ...quiz.bank.questions,
    ...quiz.topics.flatMap((topic) => topic.questions),
  ];
  const { graded, score, passed } = gradeSubmission(questions, submitted);
  await saveQuizAttempt({
    kind: quiz.bank.kind === "chapter" ? "chapter" : "pair",
    scopeId: bankId,
    answers: graded,
    score,
    passed,
    startedAt: Number.isNaN(Date.parse(startedAt)) ? undefined : startedAt,
  });

  const subject = bankId.split(".")[0];
  revalidatePath(`/learn/${subject}`);
  revalidatePath("/learn");
  return { score, passed, completed: false };
}
