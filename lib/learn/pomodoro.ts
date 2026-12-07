import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";

export type PomodoroSettings = {
  focusMinutes: number;
  breakMinutes: number;
  sound: boolean;
};

/** The learner's focus timer settings (PLAN 3.9). Undefined when signed out. */
export async function getPomodoroSettings(): Promise<
  PomodoroSettings | undefined
> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return undefined;
  const { data } = await supabase
    .from("profile")
    .select("pomodoro_focus_minutes, pomodoro_break_minutes, sound_on")
    .maybeSingle();
  if (!data) return undefined;
  return {
    focusMinutes: data.pomodoro_focus_minutes,
    breakMinutes: data.pomodoro_break_minutes,
    sound: data.sound_on,
  };
}
