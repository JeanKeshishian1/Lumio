/**
 * Savage mode (docs/PLAN.md 3.12): the shape of the lines file
 * (content/savage-lines.ts) and pure helpers to pick and fill a line.
 */

import type { ShameTrigger } from "@/lib/domain/shame";

export type SavageLines = {
  nicknames: string[];
  insideJokes: string[];
  wrongAnswer: string[];
  nothingYet: string[];
  studiedToday: string[];
  streakDead: string[];
  freezeUsed: string[];
  reminders: string[];
  streakSaver: string[];
  recapReady: string[];
  recapGoodWeek: string[];
  recapSlowWeek: string[];
  recapEmptyWeek: string[];
  achievements: { when: ShameTrigger; title: string; text: string }[];
};

/** Values for the {placeholders} a line may use. */
export type LineValues = { days?: number; freezes?: number };

/** Nickname used when the nicknames list is empty. */
const FALLBACK_NAME = "esh";

/**
 * Fills a line's placeholders: {name} is a random nickname (each {name}
 * picked on its own), {days} and {freezes} are numbers.
 */
export function fillLine(
  line: string,
  nicknames: readonly string[],
  values: LineValues,
  random: () => number,
): string {
  return line.replace(/\{(name|days|freezes)\}/g, (match, key: string) => {
    if (key === "name") {
      return nicknames.length
        ? nicknames[Math.floor(random() * nicknames.length)]
        : FALLBACK_NAME;
    }
    const value = values[key as keyof LineValues];
    return value === undefined ? match : String(value);
  });
}

/** A line asking for {days} or {freezes} needs a number to show (1+ days). */
function fits(line: string, values: LineValues): boolean {
  if (line.includes("{days}") && !(values.days && values.days > 0)) {
    return false;
  }
  return !line.includes("{freezes}") || values.freezes !== undefined;
}

/**
 * A random line from a group, filled in. Inside jokes join the pool when
 * `withJokes` is set. Lines whose numbers are missing are skipped.
 * Undefined when there is nothing to say.
 */
export function pickLine(
  lines: SavageLines,
  group: readonly string[],
  random: () => number,
  values: LineValues = {},
  withJokes = false,
): string | undefined {
  const pool = (withJokes ? [...group, ...lines.insideJokes] : group).filter(
    (line) => fits(line, values),
  );
  if (pool.length === 0) return undefined;
  const line = pool[Math.floor(random() * pool.length)];
  return fillLine(line, lines.nicknames, values, random);
}

/** A seed from text (FNV-1a), so the same place gets the same line. */
export function textSeed(text: string): number {
  let hash = 2166136261;
  for (const char of text) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  }
  return hash >>> 0;
}

/** A random nickname for a title, or undefined when the list is empty. */
export function pickNickname(
  lines: SavageLines,
  random: () => number,
): string | undefined {
  const { nicknames } = lines;
  return nicknames.length
    ? nicknames[Math.floor(random() * nicknames.length)]
    : undefined;
}
