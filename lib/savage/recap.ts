import { pickLine, type SavageLines } from "./lines";

/**
 * Papatya's verdict on a week in savage mode (PLAN 3.12): good when the
 * planned study time was met, empty when nothing counted, slow otherwise.
 */
export function recapRoast(
  lines: SavageLines,
  week: { studyMinutes: number; plannedMinutes: number; activeDays: number },
  random: () => number,
): string | undefined {
  const group =
    week.activeDays === 0 && week.studyMinutes === 0
      ? lines.recapEmptyWeek
      : week.plannedMinutes > 0 && week.studyMinutes >= week.plannedMinutes
        ? lines.recapGoodWeek
        : lines.recapSlowWeek;
  return pickLine(lines, group, random);
}
