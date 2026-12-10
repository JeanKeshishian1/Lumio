import { connection } from "next/server";

import { localDate } from "@/lib/domain/dates";
import type { PhotoCard } from "@/lib/photo/cards";

import { signedIn } from "./progress";
import { timeZoneOf } from "./review";
import { createClient } from "./server";

/**
 * Photos the signed-in learner had read today, in their zone (PLAN 3.14).
 * Undefined if it can't be read, so the caller can refuse rather than risk
 * going over the free tier.
 */
export async function scannedToday(): Promise<
  { count: number; today: string } | undefined
> {
  const { supabase } = await signedIn();
  const today = localDate(new Date(), await timeZoneOf(supabase));
  const { count, error } = await supabase
    .from("photo_scans")
    .select("id", { count: "exact", head: true })
    .eq("local_date", today);
  if (error) {
    console.error("Loading today's photo count failed:", error.message);
    return undefined;
  }
  return { count: count ?? 0, today };
}

/** Counts one photo (the day only; the photo is never stored). */
export async function logScan(today: string): Promise<boolean> {
  const { supabase, userId } = await signedIn();
  const { error } = await supabase
    .from("photo_scans")
    .insert({ user_id: userId, local_date: today });
  if (error) console.error("Saving a photo scan failed:", error.message);
  return !error;
}

export type SavedPhotoCard = PhotoCard & { id: string };

/** The learner's photo cards, newest first. */
export async function listPhotoCards(): Promise<SavedPhotoCard[]> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("photo_cards")
    .select("id, front, back")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) {
    console.error("Loading photo cards failed:", error.message);
    return [];
  }
  return data;
}

export async function savePhotoCards(cards: PhotoCard[]): Promise<boolean> {
  if (cards.length === 0) return true;
  const { supabase, userId } = await signedIn();
  const { error } = await supabase
    .from("photo_cards")
    .insert(cards.map((card) => ({ ...card, user_id: userId })));
  if (error) console.error("Saving photo cards failed:", error.message);
  return !error;
}

export async function deletePhotoCard(id: string): Promise<boolean> {
  const { supabase } = await signedIn();
  const { error } = await supabase.from("photo_cards").delete().eq("id", id);
  if (error) console.error("Deleting a photo card failed:", error.message);
  return !error;
}
