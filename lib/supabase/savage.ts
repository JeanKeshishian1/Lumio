import { connection } from "next/server";

import { signedIn } from "./progress";
import { createClient } from "./server";

/**
 * Whether savage mode is on for the signed-in learner (PLAN 3.12). On by
 * default, also when signed out or if loading fails.
 */
export async function getSavageMode(): Promise<boolean> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return true;
  const { data, error } = await supabase
    .from("profile")
    .select("savage_mode")
    .maybeSingle();
  if (error) {
    console.error("Loading savage mode failed:", error.message);
    return true;
  }
  return data?.savage_mode ?? true;
}

/** Turns savage mode on or off for the signed-in learner. */
export async function saveSavageMode(on: boolean): Promise<void> {
  const { supabase, userId } = await signedIn();
  const { error } = await supabase
    .from("profile")
    .update({ savage_mode: on })
    .eq("user_id", userId);
  if (error) throw new Error(`Saving savage mode failed: ${error.message}`);
}
