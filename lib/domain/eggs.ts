/**
 * Easter eggs (PLAN 3.13). Pure: callers pass the time.
 *
 * - Tap Papatya 10 times quickly and it gets dizzy.
 * - Search for the cheat code and every button is a daisy for a day.
 * - On April 1 (the learner's date) the whole app is upside down, until
 *   the learner flips it back.
 */

import { localDate, type LocalDate } from "./dates";

/**
 * The cheat code, typed in the search box. The owner picks it and tells
 * the learner (or doesn't): change it here, nowhere else. Letters only;
 * case and spaces are ignored.
 */
export const CHEAT_CODE = "tsantsratsa";

/** How long the daisy buttons last once the code is typed. */
export const DAISY_DAY_MS = 24 * 60 * 60 * 1000;

/** Taps it takes to make Papatya dizzy. */
export const DIZZY_TAPS = 10;
/** A longer pause between taps starts the count again. */
export const TAP_GAP_MS = 1_200;
/** How long Papatya stays dizzy. */
export const DIZZY_MS = 4_000;

/** Whether a search is the cheat code: case and spaces don't matter. */
export function isCheatCode(text: string): boolean {
  return text.toLowerCase().replace(/\s+/g, "") === CHEAT_CODE;
}

/** Until when the daisies last, if the code is typed at `now`. */
export function daisyUntil(now: number): number {
  return now + DAISY_DAY_MS;
}

/** Whether the daisies saved as `until` are still on at `now`. */
export function daisiesOn(until: number | undefined, now: number): boolean {
  return until !== undefined && now < until;
}

/** The tap count after a tap at `now`, given the previous tap. */
export function countTap(
  previous: { count: number; at: number } | undefined,
  now: number,
): number {
  if (!previous || now - previous.at > TAP_GAP_MS) return 1;
  return previous.count + 1;
}

/** Whether `today` (a learner's local date) is April Fools' Day. */
export function isAprilFools(today: LocalDate): boolean {
  return today.slice(5) === "04-01";
}

/**
 * Whether the app shows upside down at `now`: on the learner's April 1,
 * unless the learner flipped it back that day (`flippedBackOn`).
 */
export function upsideDown(
  now: Date,
  timeZone: string,
  flippedBackOn: string | null,
): boolean {
  const today = localDate(now, timeZone);
  return isAprilFools(today) && flippedBackOn !== today;
}
