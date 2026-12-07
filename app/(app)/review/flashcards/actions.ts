"use server";

import { z } from "zod";

import { rateFlashcards } from "@/lib/supabase/review";

const ResultsSchema = z
  .array(z.object({ cardId: z.string().max(60), knew: z.boolean() }))
  .max(200);

/** A review round of flashcards is finished: moves each card along. */
export async function finishCardReview(results: unknown): Promise<void> {
  await rateFlashcards(ResultsSchema.parse(results));
}
