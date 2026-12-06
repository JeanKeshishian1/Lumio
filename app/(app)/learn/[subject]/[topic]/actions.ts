"use server";

import { revalidatePath } from "next/cache";

import { getTopicEntry, loadTopic } from "@/lib/content";
import {
  FLASHCARDS_STEP,
  explanationStepKey,
  explanationStepKeys,
  isSectionNumber,
} from "@/lib/learn/steps";
import { isPass, score } from "@/lib/quiz/draw";
import { grade, isPlayable } from "@/lib/quiz/grade";
import { SubmittedAnswersSchema } from "@/lib/quiz/given";
import {
  completeTopicIfDone,
  markTopicStep,
  recordTopicQuiz,
  tickSteps,
} from "@/lib/supabase/progress";
import { saveQuizAttempt } from "@/lib/supabase/quiz";

/** Ticks one explanation section ("Got it"). */
export async function tickSection(formData: FormData): Promise<void> {
  const { topicId, sections } = await readTopic(formData);
  const section = Number(formData.get("section"));
  if (!isSectionNumber(section, sections)) throw new Error("Unknown section.");
  await tickSteps(topicId, [explanationStepKey(section)]);
  revalidate(topicId);
}

/** "I've read this": ticks every section and marks the explanation read. */
export async function finishExplanation(formData: FormData): Promise<void> {
  const { topicId, sections } = await readTopic(formData);
  await tickSteps(topicId, explanationStepKeys(sections));
  await markTopicStep(topicId, "explanation_read_at");
  await completeTopicIfDone(topicId, await hasCalculations(topicId));
  revalidate(topicId);
}

/** A round of flashcards is finished: ticks the flashcards step. */
export async function finishFlashcards(topicId: string): Promise<void> {
  const formData = new FormData();
  formData.set("topic", topicId);
  const topic = await readTopic(formData);
  await tickSteps(topic.topicId, [FLASHCARDS_STEP]);
  revalidate(topic.topicId);
}

/** The practice exercises are finished: marks the exercises step done. */
export async function finishExercises(topicId: string): Promise<void> {
  const formData = new FormData();
  formData.set("topic", topicId);
  const topic = await readTopic(formData);
  await markTopicStep(topic.topicId, "exercises_done_at");
  await completeTopicIfDone(topic.topicId, true);
  revalidate(topic.topicId);
}

export type QuizResult = { score: number; passed: boolean; completed: boolean };

/**
 * A topic quiz is finished. Grades the answers again here (never trusting
 * the browser's grading), saves the attempt, keeps the best score, and
 * completes the topic if this was its last step.
 */
export async function submitTopicQuiz(
  topicId: string,
  submitted: unknown,
  startedAt: string,
): Promise<QuizResult> {
  const topic = getTopicEntry(topicId) ? await loadTopic(topicId) : undefined;
  if (!topic) throw new Error("Unknown topic.");
  const answers = SubmittedAnswersSchema.parse(submitted);

  const byId = new Map(topic.questions.map((q) => [q.id, q]));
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
  const passed = isPass(fraction);
  await saveQuizAttempt({
    kind: "topic",
    scopeId: topicId,
    answers: graded,
    score: fraction,
    passed,
    startedAt: Number.isNaN(Date.parse(startedAt)) ? undefined : startedAt,
  });
  await recordTopicQuiz(topicId, fraction, passed);
  const completed = passed
    ? await completeTopicIfDone(topicId, topic.hasCalculations)
    : false;
  revalidate(topicId);
  return { score: fraction, passed, completed };
}

async function hasCalculations(topicId: string): Promise<boolean> {
  return (await loadTopic(topicId))?.hasCalculations ?? false;
}

/** Server actions are public endpoints: only accept real, written topics. */
async function readTopic(formData: FormData) {
  const topicId = String(formData.get("topic") ?? "");
  const topic = getTopicEntry(topicId) ? await loadTopic(topicId) : undefined;
  if (!topic) throw new Error("Unknown topic.");
  return { topicId, sections: topic.explanation.sections.length };
}

function revalidate(topicId: string) {
  const subject = topicId.split(".")[0];
  revalidatePath(`/learn/${subject}/${topicId}`);
  revalidatePath(`/learn/${subject}`);
  revalidatePath("/learn");
}
