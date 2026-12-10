/**
 * The shareable recap card (docs/PLAN.md 3.14): what the picture says, built
 * from a weekly recap. Pure; components/progress/ShareRecapCard.tsx draws it.
 * Savage mode's roasts are never on it: the picture may leave the app.
 */
import type { LocalDate } from "./dates";
import { formatMinutes } from "./schedule";

export type ShareCardInput = {
  week: { start: LocalDate; end: LocalDate };
  studyMinutes: number;
  topicsCompleted: number;
  activeDays: number;
  quizzes: number;
  /** 0 to 1, or null with no quizzes. */
  averageScore: number | null;
  bestStreak: number;
  days: { date: LocalDate; counted: boolean }[];
};

export type ShareCard = {
  /** "7 – 13 Dec 2026", or across months "28 Dec – 3 Jan 2027". */
  range: string;
  /** The big number: study time. */
  hero: string;
  stats: { label: string; value: string }[];
  /** M T W T F S S, and whether each day counted. */
  days: { letter: string; counted: boolean }[];
  /** A cheerful line under it all. */
  cheer: string;
  /** The image's file name. */
  fileName: string;
};

function parts(date: LocalDate) {
  const d = new Date(`${date}T00:00:00Z`);
  const month = new Intl.DateTimeFormat("en-GB", {
    month: "short",
    timeZone: "UTC",
  }).format(d);
  return { day: d.getUTCDate(), month, year: d.getUTCFullYear() };
}

export function weekRange(start: LocalDate, end: LocalDate): string {
  const a = parts(start);
  const b = parts(end);
  if (a.year !== b.year) {
    return `${a.day} ${a.month} ${a.year} – ${b.day} ${b.month} ${b.year}`;
  }
  return a.month === b.month
    ? `${a.day} – ${b.day} ${b.month} ${b.year}`
    : `${a.day} ${a.month} – ${b.day} ${b.month} ${b.year}`;
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/** A line to match the week. */
export function cheerFor(activeDays: number, topicsCompleted: number): string {
  if (activeDays === 7) return "Seven days out of seven. Unstoppable.";
  if (activeDays >= 5) return "A strong week. Papatya is in full bloom.";
  if (topicsCompleted >= 3) return "Topics falling like petals.";
  if (activeDays >= 3) return "Steady steps, week by week.";
  if (activeDays >= 1) return "Every day counts. Here's to the next week.";
  return "A rest week. Next week starts fresh.";
}

export function shareCard(input: ShareCardInput): ShareCard {
  return {
    range: weekRange(input.week.start, input.week.end),
    hero: formatMinutes(input.studyMinutes),
    stats: [
      { label: "Topics finished", value: String(input.topicsCompleted) },
      { label: "Days studied", value: `${input.activeDays} of 7` },
      {
        label: "Quizzes",
        value:
          input.averageScore === null
            ? String(input.quizzes)
            : `${input.quizzes} · ${Math.round(input.averageScore * 100)}%`,
      },
      { label: "Best streak", value: plural(input.bestStreak, "day") },
    ],
    days: input.days.map((d, i) => ({
      letter: "MTWTFSS"[i] ?? "",
      counted: d.counted,
    })),
    cheer: cheerFor(input.activeDays, input.topicsCompleted),
    fileName: `papatya-week-${input.week.start}.png`,
  };
}
