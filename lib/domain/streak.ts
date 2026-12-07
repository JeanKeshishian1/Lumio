import { addDays, type LocalDate } from "./dates";

/**
 * The daily streak and its automatic freezes (docs/PLAN.md 3.6).
 *
 * Days are the learner's local dates. When a day ends it's closed once:
 * counted → the streak grows; not counted with a freeze left this month →
 * a freeze is used and the streak holds; otherwise the streak resets.
 * Closing is idempotent: `lastClosed` says how far it has got, so running
 * it again (hourly cron, or on opening the app) changes nothing.
 */
export const FREEZES_PER_MONTH = 2;

export type DayStatus = "active" | "frozen" | "missed";

export type StreakState = {
  current: number;
  longest: number;
  /** The last day closed. */
  lastClosed: LocalDate;
  /** Month the freeze count is for, "YYYY-MM". */
  freezeMonth: string;
  freezesUsed: number;
};

/** A fresh streak: nothing before `today` is held against the learner. */
export function startStreak(today: LocalDate): StreakState {
  return {
    current: 0,
    longest: 0,
    lastClosed: addDays(today, -1),
    freezeMonth: monthOf(today),
    freezesUsed: 0,
  };
}

export function monthOf(day: LocalDate): string {
  return day.slice(0, 7);
}

/** Freezes left in `today`'s month. */
export function freezesLeft(state: StreakState, today: LocalDate): number {
  const used = state.freezeMonth === monthOf(today) ? state.freezesUsed : 0;
  return Math.max(0, FREEZES_PER_MONTH - used);
}

/**
 * Closes every day after `lastClosed` up to yesterday. `counted` holds the
 * days with something that counts (PLAN 3.6). Returns the closed days, in
 * order, and the new state.
 */
export function closeDays(
  state: StreakState,
  today: LocalDate,
  counted: ReadonlySet<LocalDate>,
): { days: { day: LocalDate; status: DayStatus }[]; state: StreakState } {
  const days: { day: LocalDate; status: DayStatus }[] = [];
  let next = { ...state };
  for (
    let day = addDays(state.lastClosed, 1);
    day < today;
    day = addDays(day, 1)
  ) {
    if (next.freezeMonth !== monthOf(day)) {
      next = { ...next, freezeMonth: monthOf(day), freezesUsed: 0 };
    }
    let status: DayStatus;
    if (counted.has(day)) {
      status = "active";
      next.current += 1;
      next.longest = Math.max(next.longest, next.current);
    } else if (next.freezesUsed < FREEZES_PER_MONTH) {
      status = "frozen";
      next.freezesUsed += 1;
    } else {
      status = "missed";
      next.current = 0;
    }
    next.lastClosed = day;
    days.push({ day, status });
  }
  return { days, state: next };
}

/**
 * The streak to show today: the closed streak, plus today once something
 * has counted.
 */
export function shownStreak(state: StreakState, todayCounted: boolean): number {
  return state.current + (todayCounted ? 1 : 0);
}
