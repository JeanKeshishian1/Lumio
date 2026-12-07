"use server";

import { z } from "zod";

import { canSaveFocus } from "@/lib/domain/pomodoro";
import { signedIn } from "@/lib/supabase/progress";

const FocusSchema = z.object({
  startedAt: z.number().int().positive(),
  minutes: z.number().int().min(5).max(120),
  topicId: z
    .string()
    .regex(/^(bio|chem)\.[a-z]+\.t[0-9]{2}$/)
    .nullable(),
});

/**
 * Records a finished pomodoro focus session (PLAN 3.9), worth XP. Saving
 * the same session twice keeps one row.
 */
export async function saveFocusSession(
  input: z.input<typeof FocusSchema>,
): Promise<{ saved: boolean }> {
  const parsed = FocusSchema.safeParse(input);
  if (!parsed.success) return { saved: false };
  const { startedAt, minutes, topicId } = parsed.data;
  if (!canSaveFocus(startedAt, minutes, Date.now())) return { saved: false };

  const { supabase, userId } = await signedIn();
  const { error } = await supabase.from("pomodoro_sessions").upsert(
    {
      user_id: userId,
      started_at: new Date(startedAt).toISOString(),
      minutes,
      topic_id: topicId,
    },
    { onConflict: "user_id,started_at", ignoreDuplicates: true },
  );
  if (error) {
    console.error("Saving a focus session failed:", error.message);
    return { saved: false };
  }
  return { saved: true };
}
