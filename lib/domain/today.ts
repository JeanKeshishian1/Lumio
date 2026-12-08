import type { LocalDate } from "./dates";
import type { DayStatus } from "./streak";

/**
 * Small rules for the Today screen (docs/PLAN.md 3.7 and 3.8). Pure: the
 * caller passes the learner's local hour and day.
 */
export function greeting(hour: number): string {
  if (hour < 5) return "Hello, night owl";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/**
 * Papatya's mood: glowing once today counts, wrapped in a blanket the day
 * after a freeze, sleepy while nothing is done yet. (The party hat shows
 * on level-ups and badges, from the celebration.)
 */
export type MascotMood =
  | "glowing"
  | "sleepy"
  | "blanket"
  | "party"
  /** Savage mode (PLAN 3.12): drooping, when nothing is done today. */
  | "wilting";

export function mascotMood(
  todayCounted: boolean,
  yesterday: DayStatus | undefined,
): MascotMood {
  if (todayCounted) return "glowing";
  if (yesterday === "frozen") return "blanket";
  return "sleepy";
}

/** Whole days from `today` to `day` (negative once it's past). */
export function daysUntil(today: LocalDate, day: LocalDate): number {
  return Math.round(
    (Date.parse(`${day}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) /
      86_400_000,
  );
}
