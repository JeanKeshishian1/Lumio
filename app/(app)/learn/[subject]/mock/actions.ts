"use server";

import { MOCK_EXAM_SIZE, timedScore } from "@/lib/domain/exams";
import { getMockExam } from "@/lib/learn/exam";
import { isPass } from "@/lib/quiz/draw";
import { gradeSubmission } from "@/lib/quiz/submit";
import { saveQuizAttempt } from "@/lib/supabase/quiz";

import type { QuizOutcome } from "@/components/quiz/QuizRunner";

/**
 * A mock exam is finished, maybe because time ran out. Questions it asked
 * but that weren't answered count as wrong. Mock exams are practice: they
 * don't move progress bars (PLAN 6.2).
 */
export async function submitMockExam(
  subjectId: string,
  submitted: unknown,
  startedAt: string,
  asked: number,
): Promise<QuizOutcome> {
  const exam = await getMockExam(subjectId);
  if (!exam || !exam.open) throw new Error("This exam isn't open.");

  const questions = [
    ...exam.extra,
    ...exam.topics.flatMap((topic) => topic.questions),
  ];
  const { graded } = gradeSubmission(questions, submitted);
  const correct = graded.filter((a) => a.correct).length;
  const score = timedScore(
    correct,
    graded.length,
    Number.isInteger(asked) ? asked : 0,
    MOCK_EXAM_SIZE,
  );
  const passed = isPass(score);
  // Nothing answered before time ran out: nothing to save.
  if (graded.length > 0) {
    await saveQuizAttempt({
      kind: "mock",
      scopeId: exam.subject.id,
      answers: graded,
      score,
      passed,
      startedAt: Number.isNaN(Date.parse(startedAt)) ? undefined : startedAt,
    });
  }
  return { score, passed, completed: false };
}
