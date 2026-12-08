/**
 * Pace warning and catch-up plan (docs/PLAN.md 3.12). When a subject falls
 * behind the study plan, Today shows how far behind it is, when it would
 * finish at the learner's recent pace, and a short plan to catch up. Pure:
 * it works from a subject's day plan, today's local date and the weekly
 * budget.
 */
import { addDays, type LocalDate } from "./dates";
import { RECENT_DAYS, budgetMinutes, type SubjectPlan } from "./schedule";

/** Smallest gap worth a warning: an hour, so a slow first day stays quiet. */
export const WARN_AFTER_MINUTES = 60;
/** Days the catch-up plan spreads the gap over. */
export const CATCH_UP_DAYS = 14;
/** Look no further than this for a projected finish. */
const MAX_PROJECTION_DAYS = 3 * 365;

export type CatchUp = {
  /** Minutes behind the planned pace. */
  behindMinutes: number;
  /** Extra minutes on each study day of the next CATCH_UP_DAYS. */
  extraPerStudyDay: number;
  /** Study days (days with a budget) in that stretch. */
  studyDays: number;
  /** The day the catch-up plan ends. */
  caughtUpBy: LocalDate;
  /**
   * When everything left would be done at the pace of the last RECENT_DAYS,
   * or null when nothing was done lately (no pace to go on).
   */
  projectedFinish: LocalDate | null;
  /** Whether that projected finish is after the start of the review weeks. */
  finishesLate: boolean;
};

/** The catch-up plan for a subject, or undefined when it needs none. */
export function catchUpPlan(
  plan: SubjectPlan,
  today: LocalDate,
  weekly: readonly number[],
): CatchUp | undefined {
  if (plan.pace !== "behind" || plan.reviewing) return undefined;
  const behind = Math.round(plan.expectedMinutes - plan.doneMinutes);
  if (behind < WARN_AFTER_MINUTES) return undefined;

  let studyDays = 0;
  for (let i = 0; i < CATCH_UP_DAYS; i += 1) {
    if (budgetMinutes(addDays(today, i), weekly) > 0) studyDays += 1;
  }
  const caughtUpBy = addDays(today, CATCH_UP_DAYS - 1);

  const perDay = plan.recentMinutes / RECENT_DAYS;
  let projectedFinish: LocalDate | null = null;
  if (perDay > 0) {
    const days = Math.ceil(plan.remainingMinutes / perDay);
    projectedFinish = days <= MAX_PROJECTION_DAYS ? addDays(today, days) : null;
  }

  return {
    behindMinutes: behind,
    // Rounded up to 5 minutes, so the number reads easily.
    extraPerStudyDay: studyDays
      ? Math.ceil(behind / studyDays / 5) * 5
      : behind,
    studyDays,
    caughtUpBy,
    projectedFinish,
    finishesLate: projectedFinish === null || projectedFinish > plan.reviewFrom,
  };
}
