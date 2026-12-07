"use server";

import { revalidatePath } from "next/cache";

import { getSectionExam } from "@/lib/learn/exam";
import { gradeSubmission } from "@/lib/quiz/submit";
import { saveQuizAttempt } from "@/lib/supabase/quiz";

import type { QuizOutcome } from "@/components/quiz/QuizRunner";

/**
 * A section exam is finished. Checks it's open, grades the answers again
 * against the section's questions and saves the attempt; a pass counts
 * toward the section (PLAN 3.2, 6.2).
 */
export async function submitSectionExam(
  sectionId: string,
  submitted: unknown,
  startedAt: string,
): Promise<QuizOutcome> {
  const exam = await getSectionExam(sectionId);
  if (!exam || !exam.unlocked) throw new Error("This exam isn't open.");

  const questions = [
    ...exam.extra,
    ...exam.topics.flatMap((topic) => topic.questions),
  ];
  const { graded, score, passed } = gradeSubmission(questions, submitted);
  await saveQuizAttempt({
    kind: "section",
    scopeId: exam.section.id,
    answers: graded,
    score,
    passed,
    startedAt: Number.isNaN(Date.parse(startedAt)) ? undefined : startedAt,
  });

  revalidatePath(`/learn/${exam.subject.id}`);
  revalidatePath("/learn");
  return { score, passed, completed: false };
}
