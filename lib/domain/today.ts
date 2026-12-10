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
 * Papatya's mood (PLAN 3.7). The party hat shows on level-ups and badges,
 * from the celebration; everything else comes from `mascotMood`.
 */
export type MascotMood =
  | "glowing"
  | "sleepy"
  | "blanket"
  | "party"
  /** Drooping: nothing done and the streak is in danger (or savage mode). */
  | "wilting"
  /** Sunglasses on: a perfect quiz today. */
  | "cool"
  /** Fast asleep in a nightcap, after the learner's midnight. */
  | "asleep"
  /** Spiral eyes and stars: tapped 10 times (an easter egg, PLAN 3.13). */
  | "dizzy";

/** From the learner's midnight until this hour, Papatya is asleep. */
export const ASLEEP_UNTIL_HOUR = 5;
/** From this hour, an unfinished day with a streak to lose wilts Papatya. */
export const DANGER_FROM_HOUR = 18;

/**
 * Papatya's mood on Today, first match wins: asleep after the learner's
 * midnight; sunglasses after a perfect quiz today; glowing once today
 * counts; wilting while the streak is in danger (evening, nothing done,
 * a streak to lose) or when savage mode says so; a blanket the day after
 * a freeze; otherwise sleepy.
 */
export function mascotMood(day: {
  /** The hour on the learner's clock. */
  hour: number;
  todayCounted: boolean;
  yesterday: DayStatus | undefined;
  /** The streak shown now. */
  streak: number;
  perfectQuizToday?: boolean;
  /** Savage mode wants Papatya to wilt. */
  savageWilting?: boolean;
}): MascotMood {
  if (day.hour < ASLEEP_UNTIL_HOUR) return "asleep";
  if (day.perfectQuizToday) return "cool";
  if (day.todayCounted) return "glowing";
  if (day.savageWilting) return "wilting";
  if (day.streak > 0 && day.hour >= DANGER_FROM_HOUR) return "wilting";
  if (day.yesterday === "frozen") return "blanket";
  return "sleepy";
}

/** Whole days from `today` to `day` (negative once it's past). */
export function daysUntil(today: LocalDate, day: LocalDate): number {
  return Math.round(
    (Date.parse(`${day}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) /
      86_400_000,
  );
}
