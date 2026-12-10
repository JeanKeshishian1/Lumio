/**
 * The daily mystery question (docs/PLAN.md 3.14): one question a day from
 * a topic the learner has already learned, the same one all day in their
 * zone. A right answer on the one try earns bonus XP.
 *
 * Pure: callers pass the learner's local date (from their time zone).
 */
import type { LocalDate } from "./dates";

/** Bonus XP for a mystery question answered right on the first try. */
export const MYSTERY_BONUS_XP = 25;

const SCOPE_PREFIX = "mystery.";

/**
 * The scope a day's answer is saved under (a "quick" attempt):
 * "mystery.20261210" for 10 Dec 2026.
 */
export function mysteryScope(date: LocalDate): string {
  return `${SCOPE_PREFIX}${date.replaceAll("-", "")}`;
}

export function isMysteryScope(scopeId: string): boolean {
  return /^mystery\.\d{8}$/.test(scopeId);
}

/** A number from a local date, to seed the day's pick. */
export function mysterySeed(date: LocalDate): number {
  let h = 2166136261;
  for (const c of `mystery:${date}`) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * The day's question: one of `questionIds` (playable questions of learned
 * topics), picked from the date alone so it stays put all day. The list
 * is sorted first, so its order doesn't matter. Undefined when empty.
 */
export function pickMystery(
  questionIds: readonly string[],
  date: LocalDate,
): string | undefined {
  if (questionIds.length === 0) return undefined;
  const sorted = [...new Set(questionIds)].sort();
  return sorted[mysterySeed(date) % sorted.length];
}

/**
 * Days whose mystery question earned the bonus: the first attempt saved
 * for that day's scope was right. Later attempts never count.
 */
export function mysteryBonusDays(
  attempts: readonly { scopeId: string; passed: boolean; finishedAt: string }[],
): number {
  const first = new Map<string, { passed: boolean; at: number }>();
  for (const a of attempts) {
    if (!isMysteryScope(a.scopeId)) continue;
    const at = Date.parse(a.finishedAt);
    const seen = first.get(a.scopeId);
    if (!seen || at < seen.at) first.set(a.scopeId, { passed: a.passed, at });
  }
  return [...first.values()].filter((f) => f.passed).length;
}
