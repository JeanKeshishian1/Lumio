"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { signedIn } from "@/lib/supabase/progress";

const hour = z.coerce.number().int().min(5).max(24);

const SettingsSchema = z
  .object({
    start: hour,
    end: hour,
    count: z.coerce.number().int().min(0).max(6),
  })
  .refine((s) => s.start < s.end, { message: "Start before end." });

/** Saves the reminder window and how many reminders a day (PLAN 3.5). */
export async function saveReminderSettings(formData: FormData): Promise<void> {
  const parsed = SettingsSchema.safeParse({
    start: formData.get("start"),
    end: formData.get("end"),
    count: formData.get("count"),
  });
  if (!parsed.success) redirect("/me/reminders?error=window");
  const { start, end, count } = parsed.data;
  const { supabase, userId } = await signedIn();
  const clock = (h: number) =>
    h === 24 ? "23:59" : `${String(h).padStart(2, "0")}:00`;
  const { error } = await supabase
    .from("profile")
    .update({
      reminder_window_start: clock(start),
      reminder_window_end: clock(end),
      reminders_per_day: count,
    })
    .eq("user_id", userId);
  if (error)
    throw new Error(`Saving reminder settings failed: ${error.message}`);
  revalidatePath("/me/reminders");
  redirect("/me/reminders?saved=1");
}
