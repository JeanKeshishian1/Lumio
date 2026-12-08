import type { DayStatus } from "./streak";

/**
 * Fake achievements for savage mode (docs/PLAN.md 3.12): when each one is
 * earned, worked out from saved work. Their names and words live in
 * content/savage-lines.ts; this is only the "when". Pure.
 */
export const SHAME_TRIGGERS = [
  /** A day closed as missed, ever. */
  "missed-day",
  /** Three or more days missed in total. */
  "missed-3",
  /** A streak freeze was used, ever. */
  "freeze-used",
  /** No freezes left this month. */
  "freezes-gone",
  /** A quiz finished between 2 and 5 am local time. */
  "late-night",
  /** A quiz failed, ever. */
  "failed-quiz",
  /** Five or more quizzes failed. */
  "failed-5",
  /** A quiz of 5+ questions scored under 30%. */
  "low-score",
  /** It's 20:00 or later and nothing counts today yet. */
  "idle-tonight",
  /** A streak of 3+ days was lost and it is 0 now. */
  "streak-lost",
] as const;

export type ShameTrigger = (typeof SHAME_TRIGGERS)[number];

export type ShameFacts = {
  /** Closed streak days in date order. */
  streakDays: readonly DayStatus[];
  quizzes: readonly {
    passed: boolean;
    questionCount: number;
    correctCount: number;
    /** Local hour (0–23) it was finished. */
    hour: number;
  }[];
  freezesLeft: number;
  todayCounted: boolean;
  /** The learner's local hour now. */
  hourNow: number;
  shownStreak: number;
  longestStreak: number;
};

/** Hour from which an empty day earns "idle-tonight". */
export const IDLE_FROM_HOUR = 20;

export function shameEarned(f: ShameFacts): Set<ShameTrigger> {
  const missed = f.streakDays.filter((d) => d === "missed").length;
  const failed = f.quizzes.filter((q) => !q.passed).length;
  const earned: [ShameTrigger, boolean][] = [
    ["missed-day", missed >= 1],
    ["missed-3", missed >= 3],
    ["freeze-used", f.streakDays.includes("frozen")],
    ["freezes-gone", f.freezesLeft === 0],
    ["late-night", f.quizzes.some((q) => q.hour >= 2 && q.hour < 5)],
    ["failed-quiz", failed >= 1],
    ["failed-5", failed >= 5],
    [
      "low-score",
      f.quizzes.some(
        (q) => q.questionCount >= 5 && q.correctCount / q.questionCount < 0.3,
      ),
    ],
    ["idle-tonight", !f.todayCounted && f.hourNow >= IDLE_FROM_HOUR],
    ["streak-lost", f.longestStreak >= 3 && f.shownStreak === 0 && missed >= 1],
  ];
  return new Set(earned.filter(([, yes]) => yes).map(([id]) => id));
}
