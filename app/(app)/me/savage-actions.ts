"use server";

import { revalidatePath } from "next/cache";

import { saveSavageMode } from "@/lib/supabase/savage";

/** The Savage mode switch on Me. */
export async function setSavageMode(on: boolean): Promise<void> {
  await saveSavageMode(on === true);
  revalidatePath("/", "layout");
}
