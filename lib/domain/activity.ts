/**
 * Activity and mistakes summaries for the Progress screen (docs/PLAN.md
 * 3.9). Pure: callers pass instants, the learner's zone and today.
 */
import { addDays, localDate, type LocalDate } from "./dates";

export type DayActivity = { date: LocalDate; count: number };

/**
 * How many things the learner did on each of the last `days` local days,
 * oldest first, ending with `today`. Anything outside the range is ignored.
 */
export function activityByDay(
  instants: readonly string[],
  timeZone: string,
  today: LocalDate,
  days: number,
): DayActivity[] {
  const counts = new Map<LocalDate, number>();
  for (const at of instants) {
    const time = Date.parse(at);
    if (Number.isNaN(time)) continue;
    const day = localDate(new Date(time), timeZone);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i - days + 1);
    return { date, count: counts.get(date) ?? 0 };
  });
}

export type SectionMistakes = {
  sectionId: string;
  open: number;
  mastered: number;
};

/**
 * Missed questions per section (from their IDs, e.g. chem.organic.t32.q04
 * is in chem.organic): still open vs mastered by review, most open first.
 */
export function mistakesBySection(
  items: readonly { itemId: string; mastered: boolean }[],
): SectionMistakes[] {
  const sections = new Map<string, SectionMistakes>();
  for (const item of items) {
    const sectionId = item.itemId.split(".").slice(0, 2).join(".");
    const entry = sections.get(sectionId) ?? {
      sectionId,
      open: 0,
      mastered: 0,
    };
    if (item.mastered) entry.mastered += 1;
    else entry.open += 1;
    sections.set(sectionId, entry);
  }
  return [...sections.values()].sort(
    (a, b) =>
      b.open - a.open ||
      b.mastered - a.mastered ||
      a.sectionId.localeCompare(b.sectionId),
  );
}
