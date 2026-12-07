"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { localDate } from "@/lib/domain/dates";
import { WEEKDAYS } from "@/lib/domain/schedule";
import { signedIn } from "@/lib/supabase/progress";
import { timeZoneOf } from "@/lib/supabase/review";

const day = z.iso.date();
/** Hours a day, saved as minutes in 15 minute steps (at most 8 h). */
const hours = z.coerce
  .number()
  .min(0)
  .max(8)
  .transform((h) => Math.round((h * 60) / 15) * 15);

const ScheduleSchema = z.object({
  examChemistry: day,
  examBiology: day,
  weekly: z
    .array(hours)
    .length(7)
    .refine((w) => w.some((m) => m > 0), { message: "no study time" }),
});

/** Saves exam deadlines and the weekly study time (PLAN 3.10). */
export async function saveSchedule(formData: FormData): Promise<void> {
  const parsed = ScheduleSchema.safeParse({
    examChemistry: formData.get("examChemistry"),
    examBiology: formData.get("examBiology"),
    weekly: WEEKDAYS.map((_, i) => formData.get(`day${i}`) ?? ""),
  });
  if (!parsed.success) redirect("/me/schedule?error=invalid");
  const { examChemistry, examBiology, weekly } = parsed.data;

  const { supabase, userId } = await signedIn();
  const today = localDate(new Date(), await timeZoneOf(supabase));
  if (examChemistry <= today || examBiology <= today) {
    redirect("/me/schedule?error=past");
  }
  const { error } = await supabase
    .from("profile")
    .update({
      exam_date_chemistry: examChemistry,
      exam_date_biology: examBiology,
      weekly_minutes: weekly,
    })
    .eq("user_id", userId);
  if (error) throw new Error(`Saving the study plan failed: ${error.message}`);
  revalidatePath("/me/schedule");
  revalidatePath("/");
  redirect("/me/schedule?saved=1");
}
