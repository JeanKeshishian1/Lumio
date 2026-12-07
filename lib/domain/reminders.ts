/**
 * Daily reminders (docs/PLAN.md 3.5). Pure: times are minutes after the
 * learner's local midnight, and the caller passes the random source.
 */
export const MIN_GAP_MINUTES = 90;

/** When the streak saver may nudge: 21:00 on the learner's clock. */
export const STREAK_SAVER_MINUTES = 21 * 60;

/** A reminder not sent within this long of its time is skipped. */
export const SEND_GRACE_MINUTES = 30;

/** No reminder while the learner was active in the last this many minutes. */
export const RECENTLY_ACTIVE_MINUTES = 60;

/** "09:00" or "09:00:00" → 540. */
export function clockMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Picks `count` random times in [start, end), at least MIN_GAP_MINUTES
 * apart, sorted. Each spacing is equally likely: spread the spare time
 * at random, then add the gaps. Fewer times when the window is too short.
 */
export function pickReminderTimes(
  start: number,
  end: number,
  count: number,
  random: () => number,
): number[] {
  const length = end - start;
  if (length <= 0 || count <= 0) return [];
  const fits = Math.min(count, Math.floor((length - 1) / MIN_GAP_MINUTES) + 1);
  const slack = length - 1 - (fits - 1) * MIN_GAP_MINUTES;
  return Array.from({ length: fits }, () => Math.floor(random() * (slack + 1)))
    .sort((a, b) => a - b)
    .map((offset, i) => start + offset + i * MIN_GAP_MINUTES);
}

/**
 * Whether the streak saver should nudge now: it's 21:00 or later, nothing
 * counted today, and it hasn't nudged today.
 */
export function streakSaverDue(
  nowMinutes: number,
  todayCounted: boolean,
  alreadySent: boolean,
): boolean {
  return nowMinutes >= STREAK_SAVER_MINUTES && !todayCounted && !alreadySent;
}
