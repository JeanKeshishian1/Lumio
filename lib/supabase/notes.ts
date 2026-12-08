import { connection } from "next/server";

import { createClient } from "./server";
import { signedIn } from "./progress";

/** A highlight or note on one explanation part (PLAN 3.12). */
export type LessonNote = {
  id: string;
  topicId: string;
  part: number;
  /** The marked words, or null for a note on the whole part. */
  quote: string | null;
  /** The learner's own words, or null for a plain highlight. */
  body: string | null;
  updatedAt: string;
};

const COLUMNS = "id, topic_id, part, quote, body, updated_at";

type Row = {
  id: string;
  topic_id: string;
  part: number;
  quote: string | null;
  body: string | null;
  updated_at: string;
};

function toNote(row: Row): LessonNote {
  return {
    id: row.id,
    topicId: row.topic_id,
    part: row.part,
    quote: row.quote,
    body: row.body,
    updatedAt: row.updated_at,
  };
}

/**
 * The learner's notes and highlights, for one topic or all of them, oldest
 * first. Null when signed out or sign-in isn't set up, so screens can hide
 * the notes tools; an empty list when the query fails.
 */
export async function getLessonNotes(
  topicId?: string,
): Promise<LessonNote[] | null> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return null;
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return null;
  let query = supabase
    .from("lesson_notes")
    .select(COLUMNS)
    .order("created_at", { ascending: true });
  if (topicId) query = query.eq("topic_id", topicId);
  const { data, error } = await query;
  if (error) {
    console.error("Loading lesson notes failed:", error.message);
    return [];
  }
  return data.map(toNote);
}

/** Saves a new highlight or note. */
export async function insertLessonNote(note: {
  topicId: string;
  part: number;
  quote: string | null;
  body: string | null;
}): Promise<void> {
  const { supabase, userId } = await signedIn();
  const { error } = await supabase.from("lesson_notes").insert({
    user_id: userId,
    topic_id: note.topicId,
    part: note.part,
    quote: note.quote,
    body: note.body,
  });
  if (error) throw new Error(`Saving the note failed: ${error.message}`);
}

/**
 * Changes a note's words. Emptying a note on a highlight keeps the highlight;
 * emptying a note without one deletes it.
 */
export async function updateLessonNote(
  id: string,
  body: string | null,
): Promise<void> {
  const { supabase } = await signedIn();
  if (body === null) {
    const { error } = await supabase
      .from("lesson_notes")
      .delete()
      .eq("id", id)
      .is("quote", null);
    if (error) throw new Error(`Saving the note failed: ${error.message}`);
  }
  const { error } = await supabase
    .from("lesson_notes")
    .update({ body, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(`Saving the note failed: ${error.message}`);
}

/** Deletes a highlight or note. */
export async function deleteLessonNote(id: string): Promise<void> {
  const { supabase } = await signedIn();
  const { error } = await supabase.from("lesson_notes").delete().eq("id", id);
  if (error) throw new Error(`Deleting the note failed: ${error.message}`);
}
