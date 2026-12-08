"use server";

import { SIMULATOR_SIZE, simulatorScope } from "@/lib/domain/simulator";
import { timedScore } from "@/lib/domain/exams";
import { getSimulatorBanks } from "@/lib/learn/simulator";
import { isPass } from "@/lib/quiz/draw";
import { gradeSubmission } from "@/lib/quiz/submit";
import { saveQuizAttempt } from "@/lib/supabase/quiz";

import type { QuizOutcome } from "@/components/quiz/QuizRunner";

/**
 * An exam simulator go is finished, maybe because time ran out. Questions
 * it asked but that weren't answered count as wrong. Like mock exams it is
 * practice: progress bars don't move, but answers feed mistakes and review.
 */
export async function submitSimulator(
  subjectId: string,
  submitted: unknown,
  startedAt: string,
  asked: number,
): Promise<QuizOutcome> {
  const banks = await getSimulatorBanks(subjectId);
  if (!banks) throw new Error("Unknown subject.");

  const { graded } = gradeSubmission(banks.questions, submitted);
  const correct = graded.filter((a) => a.correct).length;
  const score = timedScore(
    correct,
    graded.length,
    Number.isInteger(asked) ? asked : 0,
    SIMULATOR_SIZE,
  );
  const passed = isPass(score);
  // Nothing answered before time ran out: nothing to save or report.
  if (graded.length === 0) return { score, passed, completed: false };
  const id = await saveQuizAttempt({
    kind: "mock",
    scopeId: simulatorScope(subjectId),
    answers: graded,
    score,
    passed,
    startedAt: Number.isNaN(Date.parse(startedAt)) ? undefined : startedAt,
  });
  return {
    score,
    passed,
    completed: false,
    reportHref: `/learn/${subjectId}/simulator/report/${id}`,
  };
}
