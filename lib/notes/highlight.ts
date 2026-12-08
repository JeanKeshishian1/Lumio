/**
 * Highlights in lessons (docs/PLAN.md 3.12). A highlight is saved as the
 * words the learner marked, not as positions, so it survives small layout
 * changes. These pure helpers find those words again in a part's text.
 */

/** Longest highlight, in characters (matches the database check). */
export const MAX_QUOTE = 600;
/** Longest note, in characters (matches the database check). */
export const MAX_NOTE = 2000;
/** Shortest selection worth highlighting. */
export const MIN_QUOTE = 3;

/** A selection as it will be saved: single spaces, trimmed, or undefined. */
export function cleanQuote(selected: string): string | undefined {
  const quote = selected.replace(/\s+/g, " ").trim();
  if (quote.length < MIN_QUOTE || quote.length > MAX_QUOTE) return undefined;
  return quote;
}

export type TextRange = { start: number; end: number };

/**
 * Where `quote` sits in `text`, ignoring differences in white space, as
 * positions in `text`. Undefined when the words are no longer there.
 */
export function findQuote(text: string, quote: string): TextRange | undefined {
  // Squash white space in the text, remembering where each kept character was.
  const kept: number[] = [];
  let squashed = "";
  let lastSpace = true;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (/\s/.test(c)) {
      if (lastSpace) continue;
      squashed += " ";
      lastSpace = true;
    } else {
      squashed += c;
      lastSpace = false;
    }
    kept.push(i);
  }
  const needle = quote.replace(/\s+/g, " ").trim();
  if (!needle) return undefined;
  const at = squashed.indexOf(needle);
  if (at < 0) return undefined;
  return { start: kept[at], end: kept[at + needle.length - 1] + 1 };
}

/** The ranges of several quotes in a text, sorted and with overlaps merged. */
export function highlightRanges(text: string, quotes: string[]): TextRange[] {
  const ranges = quotes
    .map((q) => findQuote(text, q))
    .filter((r): r is TextRange => r !== undefined)
    .sort((a, b) => a.start - b.start);
  const merged: TextRange[] = [];
  for (const range of ranges) {
    const last = merged.at(-1);
    if (last && range.start <= last.end)
      last.end = Math.max(last.end, range.end);
    else merged.push({ ...range });
  }
  return merged;
}
