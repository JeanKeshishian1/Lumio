import type { DayStatus } from "@/lib/domain/streak";

import { pickLine, type SavageLines } from "./lines";

export type TodayRoast = { line: string; wilting: boolean };

/**
 * What Papatya says on Today in savage mode (PLAN 3.12), from the streak:
 * a backhanded compliment once today counts, drama the day after a freeze,
 * a eulogy when the streak is gone, and nagging (wilting) otherwise. Inside
 * jokes join every pool.
 */
export function todayRoast(
  lines: SavageLines,
  streak: {
    todayCounted: boolean;
    yesterday: DayStatus | undefined;
    shown: number;
    longest: number;
    freezesLeft: number;
  },
  random: () => number,
): TodayRoast | undefined {
  const [group, wilting] = streak.todayCounted
    ? [lines.studiedToday, false]
    : streak.yesterday === "frozen"
      ? [lines.freezeUsed, false]
      : streak.shown === 0 && streak.longest > 0
        ? [lines.streakDead, true]
        : [lines.nothingYet, true];
  const line = pickLine(
    lines,
    group,
    random,
    { days: streak.shown, freezes: streak.freezesLeft },
    true,
  );
  return line ? { line, wilting } : undefined;
}
