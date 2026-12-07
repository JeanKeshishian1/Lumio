"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { signedIn } from "@/lib/supabase/progress";

const FocusSettingsSchema = z.object({
  focus: z.coerce.number().int().min(5).max(120),
  break: z.coerce.number().int().min(1).max(60),
  sound: z.boolean(),
});

/** Saves the focus timer lengths and sound (PLAN 3.9). */
export async function saveFocusSettings(formData: FormData): Promise<void> {
  const parsed = FocusSettingsSchema.safeParse({
    focus: formData.get("focus"),
    break: formData.get("break"),
    sound: formData.get("sound") === "on",
  });
  if (!parsed.success) redirect("/me/focus?error=1");
  const { supabase, userId } = await signedIn();
  const { error } = await supabase
    .from("profile")
    .update({
      pomodoro_focus_minutes: parsed.data.focus,
      pomodoro_break_minutes: parsed.data.break,
      sound_on: parsed.data.sound,
    })
    .eq("user_id", userId);
  if (error) throw new Error(`Saving focus settings failed: ${error.message}`);
  revalidatePath("/me/focus");
  redirect("/me/focus?saved=1");
}
