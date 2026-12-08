"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getTopicEntry, loadTopic } from "@/lib/content";
import { MAX_NOTE, MAX_QUOTE, MIN_QUOTE } from "@/lib/notes/highlight";
import {
  deleteLessonNote,
  insertLessonNote,
  updateLessonNote,
} from "@/lib/supabase/notes";

const body = z
  .string()
  .trim()
  .max(MAX_NOTE)
  .transform((s) => s || null);

const NewNoteSchema = z
  .object({
    topicId: z.string(),
    part: z.int().min(1),
    quote: z.string().trim().min(MIN_QUOTE).max(MAX_QUOTE).nullable(),
    body: body.nullable(),
  })
  .refine((n) => n.quote !== null || n.body !== null, "Empty note.");

/** Saves a highlight (quote only), a note on a part (body only) or both. */
export async function addLessonNote(input: {
  topicId: string;
  part: number;
  quote: string | null;
  body: string | null;
}): Promise<void> {
  const note = NewNoteSchema.parse(input);
  const entry = getTopicEntry(note.topicId);
  const topic = entry ? await loadTopic(note.topicId) : undefined;
  if (!entry || !topic) throw new Error("Unknown topic.");
  if (note.part > topic.explanation.sections.length) {
    throw new Error("Unknown part.");
  }
  await insertLessonNote(note);
  revalidate(entry.subject.id, note.topicId);
}

/** Changes a note's words. */
export async function editLessonNote(input: {
  id: string;
  topicId: string;
  body: string;
}): Promise<void> {
  const id = z.uuid().parse(input.id);
  await updateLessonNote(id, body.parse(input.body));
  const entry = getTopicEntry(input.topicId);
  if (entry) revalidate(entry.subject.id, entry.topic.id);
}

/** Deletes a highlight or note. */
export async function removeLessonNote(input: {
  id: string;
  topicId: string;
}): Promise<void> {
  await deleteLessonNote(z.uuid().parse(input.id));
  const entry = getTopicEntry(input.topicId);
  if (entry) revalidate(entry.subject.id, entry.topic.id);
}

function revalidate(subjectId: string, topicId: string) {
  revalidatePath(`/learn/${subjectId}/${topicId}`);
  revalidatePath("/review/notes");
}
