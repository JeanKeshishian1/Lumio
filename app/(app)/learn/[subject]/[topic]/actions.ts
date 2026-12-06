"use server";

import { revalidatePath } from "next/cache";

import { getTopicEntry, loadTopic } from "@/lib/content";
import {
  FLASHCARDS_STEP,
  explanationStepKey,
  explanationStepKeys,
  isSectionNumber,
} from "@/lib/learn/steps";
import { markTopicStep, tickSteps } from "@/lib/supabase/progress";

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
  revalidate(topic.topicId);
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
