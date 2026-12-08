/**
 * The weekly recap (docs/PLAN.md 3.12): every Sunday the learner gets a
 * summary of the week, Monday to Sunday in their own time zone. Pure: the
 * caller passes the week's saved work and the study plan.
 */
import { addDays, localDate, type LocalDate } from "./dates";
import {
  budgetBetween,
  topicDoneMinutes,
  weekdayIndex,
  type SubjectInput,
} from "./schedule";

/** Local hour on Sunday when the recap notification goes out. */
export const RECAP_HOUR = 19;

export type Week = { start: LocalDate; end: LocalDate };

/** The Monday-to-Sunday week that holds `date`. */
export function weekOf(date: LocalDate): Week {
  const start = addDays(date, -weekdayIndex(date));
  return { start, end: addDays(start, 6) };
}

/**
 * The week the recap shows by default: the week ending on the latest
 * Sunday up to today (so on Sunday it's this week, on Monday last week's).
 */
export function recapWeek(today: LocalDate): Week {
  const index = weekdayIndex(today);
  return weekOf(index === 6 ? today : addDays(today, -index - 1));
}

/** Plan minutes of finished steps in [from, to], per subject. */
export function studyMinutesBetween(
  subjects: readonly SubjectInput[],
  week: Week,
): Record<string, number> {
  const after = addDays(week.end, 1);
  return Object.fromEntries(
    subjects.map((subject) => [
      subject.id,
      Math.round(
        subject.topics.reduce(
          (sum, topic) =>
            sum +
            topicDoneMinutes(topic, after).before -
            topicDoneMinutes(topic, week.start).before,
          0,
        ),
      ),
    ]),
  );
}

export type RecapInput = {
  week: Week;
  timeZone: string;
  weekly: readonly number[];
  subjects: readonly SubjectInput[];
  /** When topics were completed: [topicId, instant]. */
  completed: readonly (readonly [string, string])[];
  /** Finished quizzes: when, and the score (0 to 1). */
  quizzes: readonly { at: string; score: number }[];
  /** Finished focus sessions: when, and minutes. */
  focus: readonly { at: string; minutes: number }[];
  /** Local days that counted for the streak. */
  countedDays: ReadonlySet<LocalDate>;
};

export type Recap = {
  week: Week;
  studyMinutes: number;
  bySubject: Record<string, number>;
  plannedMinutes: number;
  topicsCompleted: string[];
  quizzes: number;
  /** Average quiz score this week, or null with no quizzes. */
  averageScore: number | null;
  focusSessions: number;
  focusMinutes: number;
  /** Days this week that counted for the streak. */
  activeDays: number;
  /** Each day Monday to Sunday: did it count? */
  days: { date: LocalDate; counted: boolean }[];
};

/** Today offers the recap on Sunday (from the recap hour on) and Monday. */
export function recapCardDue(today: LocalDate, localHour: number): boolean {
  const day = weekdayIndex(today);
  return (day === 6 && localHour >= RECAP_HOUR) || day === 0;
}

/** Sums up one week. */
export function buildRecap(input: RecapInput): Recap {
  const { week, timeZone } = input;
  const inWeek = (at: string) => {
    const day = localDate(new Date(at), timeZone);
    return day >= week.start && day <= week.end;
  };
  const bySubject = studyMinutesBetween(input.subjects, week);
  const quizzes = input.quizzes.filter((q) => inWeek(q.at));
  const focus = input.focus.filter((f) => inWeek(f.at));
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(week.start, i);
    return { date, counted: input.countedDays.has(date) };
  });
  return {
    week,
    studyMinutes: Object.values(bySubject).reduce((a, b) => a + b, 0),
    bySubject,
    plannedMinutes: budgetBetween(
      week.start,
      addDays(week.end, 1),
      input.weekly,
    ),
    topicsCompleted: input.completed
      .filter(([, at]) => inWeek(at))
      .sort((a, b) => a[1].localeCompare(b[1]))
      .map(([id]) => id),
    quizzes: quizzes.length,
    averageScore: quizzes.length
      ? quizzes.reduce((sum, q) => sum + q.score, 0) / quizzes.length
      : null,
    focusSessions: focus.length,
    focusMinutes: focus.reduce((sum, f) => sum + f.minutes, 0),
    activeDays: days.filter((d) => d.counted).length,
    days,
  };
}

/** The one-line headline for the recap and its notification. */
export function recapHeadline(recap: Recap): string {
  const hours = Math.round((recap.studyMinutes / 60) * 10) / 10;
  const topics = recap.topicsCompleted.length;
  if (recap.activeDays === 0) {
    return "A quiet week. A fresh one starts tomorrow.";
  }
  const parts = [
    `${hours} h of study`,
    topics ? `${topics} topic${topics === 1 ? "" : "s"} finished` : "",
    `${recap.activeDays} of 7 days`,
  ].filter(Boolean);
  return `${parts.join(", ")}.`;
}
