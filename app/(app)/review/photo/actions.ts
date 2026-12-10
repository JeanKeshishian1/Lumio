"use server";

import { revalidatePath } from "next/cache";

import { describeResult, readAnswer } from "@/lib/ask/prompt";
import { getAi } from "@/lib/ask/ai";
import {
  PHOTO_DAILY_LIMIT,
  PHOTO_MODELS,
  cleanCards,
  cleanPhoto,
  photoMessages,
  photoOptions,
  readCards,
  type PhotoCard,
} from "@/lib/photo/cards";
import {
  deletePhotoCard,
  logScan,
  savePhotoCards,
  scannedToday,
} from "@/lib/supabase/photo";

export type ScanResult =
  | { ok: true; cards: PhotoCard[]; left: number }
  | { ok: false; error: string; left?: number };

/**
 * Reads a photo of notes into draft flashcards (PLAN 3.14). Checks the
 * daily limit and counts the photo before calling Workers AI, so a burst
 * of taps can't go over the free tier. Nothing is saved until the learner
 * keeps the cards; the photo itself is never stored.
 */
export async function scanPhoto(rawPhoto: unknown): Promise<ScanResult> {
  const photo = cleanPhoto(rawPhoto);
  if (!photo) {
    return { ok: false, error: "That photo couldn't be read. Try another." };
  }
  const ai = getAi();
  if (!ai) return { ok: false, error: "Photo cards aren't available here." };
  const usage = await scannedToday();
  if (!usage) {
    return { ok: false, error: "Couldn't check today's photos. Try again." };
  }
  if (usage.count >= PHOTO_DAILY_LIMIT) {
    return {
      ok: false,
      error: `That's all ${PHOTO_DAILY_LIMIT} photos for today. More tomorrow.`,
      left: 0,
    };
  }
  if (!(await logScan(usage.today))) {
    return { ok: false, error: "Couldn't send that. Try again." };
  }
  const left = PHOTO_DAILY_LIMIT - usage.count - 1;

  // Try each free vision model in turn; the first readable list wins.
  let failed = false;
  for (const model of PHOTO_MODELS) {
    try {
      const result = await ai.run(model, {
        messages: photoMessages(photo),
        ...photoOptions(model),
      });
      const answer = readAnswer(result);
      const cards = answer ? readCards(answer) : undefined;
      if (cards) {
        return cards.length
          ? { ok: true, cards, left }
          : {
              ok: false,
              error:
                "Papatya couldn't find notes to turn into cards. Try a sharper, closer photo.",
              left,
            };
      }
      console.error(
        `Photo cards: no list from ${model}:`,
        describeResult(result),
      );
    } catch (err) {
      failed = true;
      console.error(`Photo cards: ${model} failed:`, err);
    }
  }
  return {
    ok: false,
    error: failed
      ? "Papatya can't read photos right now (the free daily allowance may be used up). Try again later."
      : "Papatya couldn't make cards from that photo. Try a sharper one.",
    left,
  };
}

/** Keeps the cards the learner chose (after any edits). */
export async function keepPhotoCards(raw: unknown): Promise<boolean> {
  const ok = await savePhotoCards(cleanCards(raw));
  revalidatePath("/review/photo");
  return ok;
}

export async function removePhotoCard(id: unknown): Promise<boolean> {
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)) return false;
  const ok = await deletePhotoCard(id);
  revalidatePath("/review/photo");
  return ok;
}
