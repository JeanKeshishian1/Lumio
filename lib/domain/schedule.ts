/**
 * Study schedule and daily targets (docs/PLAN.md 3.10). Pure: callers pass
 * the learner's local date, settings and what has been done, and get the
 * day's plan back. Nothing here reads the clock.
 */
import { addDays, type LocalDate } from "./dates";
import { daysUntil } from "./today";

export type Effort = "light" | "medium" | "heavy";

/** Weekday names, Monday first, matching the weekly budget. */
export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

/** Hours a topic takes, by its effort tag (explanation, cards, exercises, quizzes). */
export const EFFORT_HOURS: Record<Effort, number> = {
  light: 1.5,
  medium: 2,
  heavy: 3,
};

/** Extra time on top of each topic for spaced review and ladder quizzes. */
export const REVIEW_SHARE = 0.2;

/** Final review weeks: 10% of the days left, at least a week. */
export const REVIEW_BUFFER_SHARE = 0.1;
export const MIN_REVIEW_BUFFER_DAYS = 7;

/** Above this share of the weekly budget, Papatya suggests more hours or a later date. */
export const OVERLOAD_RATIO = 1.5;

/** How far from the planned pace counts as ahead or behind (share of the subject). */
export const PACE_TOLERANCE = 0.02;

/** Days looked back on for the learner's recent pace. */
export const RECENT_DAYS = 14;

/** Lighter weeks run at a share of the usual budget (holidays). */
export const LIGHT_WEEKS: { from: LocalDate; to: LocalDate; factor: number }[] =
  [{ from: "2026-12-31", to: "2027-01-07", factor: 0.5 }];

/** Planned minutes for a topic, review included. */
export function topicMinutes(effort: Effort): number {
  return Math.round(EFFORT_HOURS[effort] * 60 * (1 + REVIEW_SHARE));
}

/** Day of the week, Monday = 0 … Sunday = 6. */
export function weekdayIndex(date: LocalDate): number {
  return (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;
}

/** Study minutes planned for one day (weekly budget is Monday first). */
export function budgetMinutes(
  date: LocalDate,
  weekly: readonly number[],
): number {
  const base = weekly[weekdayIndex(date)] ?? 0;
  const light = LIGHT_WEEKS.find((w) => date >= w.from && date <= w.to);
  return light ? Math.round(base * light.factor) : base;
}

/** Study minutes from `from` up to, not including, `to`. */
export function budgetBetween(
  from: LocalDate,
  to: LocalDate,
  weekly: readonly number[],
): number {
  let total = 0;
  for (let day = from; day < to; day = addDays(day, 1)) {
    total += budgetMinutes(day, weekly);
  }
  return total;
}

/** Days kept for final review before a deadline that is `daysLeft` away. */
export function reviewBufferDays(daysLeft: number): number {
  return Math.max(
    MIN_REVIEW_BUFFER_DAYS,
    Math.ceil(Math.max(daysLeft, 0) * REVIEW_BUFFER_SHARE),
  );
}

/** The first day of the final review weeks, seen from `today`. */
export function reviewStart(today: LocalDate, deadline: LocalDate): LocalDate {
  return addDays(deadline, -reviewBufferDays(daysUntil(today, deadline)));
}

/** One topic's work, with the local date each step was done (null if not yet). */
export type TopicWork = {
  id: string;
  minutes: number;
  hasCalculations: boolean;
  explanationSections: number;
  /** Local dates of the explanation sections ticked so far. */
  sectionsRead: LocalDate[];
  explanationRead: LocalDate | null;
  exercisesDone: LocalDate | null;
  quizPassed: LocalDate | null;
};

/**
 * Minutes of a topic done before `today` and on `today`. Each step is an
 * equal share (like progress), and the explanation's share is split over
 * its sections so reading part of it already counts.
 */
export function topicDoneMinutes(
  work: TopicWork,
  today: LocalDate,
): { before: number; today: number } {
  const steps = work.hasCalculations ? 3 : 2;
  const share = work.minutes / steps;
  const done = { before: 0, today: 0 };
  const credit = (date: LocalDate | null, minutes: number) => {
    if (!date || minutes <= 0) return;
    if (date === today) done.today += minutes;
    else if (date < today) done.before += minutes;
  };

  const sections = Math.max(work.explanationSections, 1);
  const read = work.sectionsRead.slice(0, sections);
  for (const date of read) credit(date, share / sections);
  // A finished explanation counts in full, even without section ticks.
  credit(work.explanationRead, share - (share / sections) * read.length);
  if (work.hasCalculations) credit(work.exercisesDone, share);
  credit(work.quizPassed, share);
  return done;
}

export type SubjectInput = {
  id: string;
  deadline: LocalDate;
  /** Topics in study (PDF) order. */
  topics: TopicWork[];
};

export type PlanInput = {
  today: LocalDate;
  /** The day the plan started, for the planned pace. */
  start: LocalDate;
  /** Study minutes per weekday, Monday first. */
  weekly: readonly number[];
  subjects: SubjectInput[];
};

export type TargetTopic = {
  id: string;
  /** True when today's target reaches the end of the topic. */
  finishes: boolean;
  /** Already finished (today). */
  done: boolean;
};

export type Pace = "ahead" | "on-track" | "behind";

export type SubjectPlan = {
  id: string;
  deadline: LocalDate;
  daysLeft: number;
  /** First day of the final review weeks. */
  reviewFrom: LocalDate;
  /** In the final review weeks (or past the deadline). */
  reviewing: boolean;
  totalMinutes: number;
  /** Left at the start of today. */
  remainingMinutes: number;
  /** Study minutes from today until the review weeks. */
  capacityMinutes: number;
  /** Share of each day's budget this subject needs (can pass 1). */
  share: number;
  targetMinutes: number;
  doneTodayMinutes: number;
  targetTopics: TargetTopic[];
  pace: Pace;
  /** Minutes done before today. */
  doneMinutes: number;
  /** Minutes the even planned spread expects done before today. */
  expectedMinutes: number;
  /** Minutes done in the RECENT_DAYS before today, for the recent pace. */
  recentMinutes: number;
};

export type DayPlan = {
  budgetMinutes: number;
  /** Share of the budget both subjects need together (1 = exactly the budget). */
  load: number;
  overloaded: boolean;
  /** Weekly study time the current dates need, in minutes (null if no time is left). */
  weeklyMinutesNeeded: number | null;
  targetMinutes: number;
  doneTodayMinutes: number;
  /** Today's goal ring, 0 to 1. */
  fraction: number;
  subjects: SubjectPlan[];
};

function pickTargetTopics(
  topics: TopicWork[],
  today: LocalDate,
  target: number,
): TargetTopic[] {
  const picked: TargetTopic[] = [];
  let planned = 0;
  for (const topic of topics) {
    if (planned >= target) break;
    const done = topicDoneMinutes(topic, today);
    const left = topic.minutes - done.before;
    if (left <= 0.5) continue;
    planned += left;
    picked.push({
      id: topic.id,
      // Close enough (within 10 min) still counts as finishing it today.
      finishes: planned <= target + 10,
      done: done.before + done.today >= topic.minutes - 0.5,
    });
  }
  return picked;
}

function planSubject(
  subject: SubjectInput,
  input: PlanInput,
): Omit<SubjectPlan, "share" | "targetMinutes" | "targetTopics"> & {
  rawShare: number;
} {
  const { today, start, weekly } = input;
  let total = 0;
  let before = 0;
  let doneToday = 0;
  let beforeRecent = 0;
  const recentFrom = addDays(today, -RECENT_DAYS);
  for (const topic of subject.topics) {
    const done = topicDoneMinutes(topic, today);
    total += topic.minutes;
    before += done.before;
    doneToday += done.today;
    beforeRecent += topicDoneMinutes(topic, recentFrom).before;
  }
  const remaining = Math.max(total - before, 0);
  const reviewFrom = reviewStart(today, subject.deadline);
  const capacity = budgetBetween(today, reviewFrom, weekly);
  const rawShare =
    remaining <= 0 ? 0 : capacity > 0 ? remaining / capacity : Infinity;

  // Planned pace: an even spread of the budget from the start day.
  const plannedFrom = start < today ? start : today;
  const plannedEnd = reviewStart(plannedFrom, subject.deadline);
  const plannedCapacity = budgetBetween(plannedFrom, plannedEnd, weekly);
  const expected =
    plannedCapacity > 0
      ? Math.min(budgetBetween(plannedFrom, today, weekly) / plannedCapacity, 1)
      : 1;
  const actual = total > 0 ? before / total : 1;
  const pace: Pace =
    actual > expected + PACE_TOLERANCE
      ? "ahead"
      : actual < expected - PACE_TOLERANCE
        ? "behind"
        : "on-track";

  return {
    id: subject.id,
    deadline: subject.deadline,
    daysLeft: daysUntil(today, subject.deadline),
    reviewFrom,
    reviewing: today >= reviewFrom,
    totalMinutes: total,
    remainingMinutes: remaining,
    capacityMinutes: capacity,
    doneTodayMinutes: doneToday,
    pace,
    doneMinutes: before,
    expectedMinutes: expected * total,
    recentMinutes: before - beforeRecent,
    rawShare,
  };
}

/**
 * Today's plan. Each subject needs a share of every study day until its
 * review weeks (what's left ÷ the study time left), so both subjects move
 * forward together and finish on time. Today's target is that share of
 * today's budget, worked out from where the learner stood this morning,
 * so finishing work doesn't move the goal.
 */
export function planDay(input: PlanInput): DayPlan {
  const budgetToday = budgetMinutes(input.today, input.weekly);
  const parts = input.subjects.map((s) => planSubject(s, input));
  const load = parts.reduce((sum, p) => sum + p.rawShare, 0);

  const subjects: SubjectPlan[] = parts.map(({ rawShare, ...part }, i) => {
    const target = Number.isFinite(rawShare)
      ? Math.min(Math.round(rawShare * budgetToday), part.remainingMinutes)
      : // No study time left before the review weeks: everything left.
        Math.round(part.remainingMinutes);
    return {
      ...part,
      share: rawShare,
      targetMinutes: target,
      targetTopics: pickTargetTopics(
        input.subjects[i].topics,
        input.today,
        target,
      ),
    };
  });

  const targetMinutes = subjects.reduce((sum, s) => sum + s.targetMinutes, 0);
  const doneTodayMinutes = Math.round(
    subjects.reduce((sum, s) => sum + s.doneTodayMinutes, 0),
  );
  const weeklyBudget = input.weekly.reduce((sum, m) => sum + m, 0);
  return {
    budgetMinutes: budgetToday,
    load,
    overloaded: load > OVERLOAD_RATIO,
    weeklyMinutesNeeded: Number.isFinite(load)
      ? Math.ceil((weeklyBudget * load) / 15) * 15
      : null,
    targetMinutes,
    doneTodayMinutes,
    fraction:
      targetMinutes > 0
        ? Math.min(doneTodayMinutes / targetMinutes, 1)
        : doneTodayMinutes > 0
          ? 1
          : 0,
    subjects,
  };
}

/** "45 min", "1 h", "1 h 30 min" (rounded to whole minutes). */
export function formatMinutes(minutes: number): string {
  const total = Math.max(Math.round(minutes), 0);
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}
