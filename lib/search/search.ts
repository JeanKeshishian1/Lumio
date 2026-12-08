/**
 * Search across every topic (docs/PLAN.md 3.9). Pure: it takes the topics'
 * text as plain documents and a query, and returns ranked hits with a short
 * snippet. No index service, no dependencies: 129 topics are small enough to
 * scan on each request.
 */

/** Where in a topic a piece of text comes from, best first. */
export type FieldKind =
  "title" | "subtopic" | "heading" | "keyPoint" | "flashcard" | "body";

export type SearchField = {
  kind: FieldKind;
  text: string;
  /** The explanation part this text sits in (1-based), when there is one. */
  part?: number;
};

export type SearchDoc = {
  topicId: string;
  subjectId: string;
  title: string;
  /** Where the topic sits, e.g. "Biology · Human body". */
  place: string;
  fields: SearchField[];
};

export type SearchHit = {
  topicId: string;
  subjectId: string;
  title: string;
  place: string;
  score: number;
  /** A short piece of matching text, or undefined when only the title hit. */
  snippet?: string;
  /** The explanation part to jump to, if the best match was in one. */
  part?: number;
};

const WEIGHT: Record<FieldKind, number> = {
  title: 12,
  subtopic: 6,
  heading: 6,
  keyPoint: 4,
  flashcard: 3,
  body: 1,
};

/** Shortest search the learner can run. */
export const MIN_QUERY_LENGTH = 2;

/** Lower case, no accents, no Markdown marks, single spaces. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[*_`|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The words of a query worth looking for (at least 2 characters). */
export function queryWords(query: string): string[] {
  const words = normalize(query)
    .split(/[^\p{L}\p{N}+-]+/u)
    .filter((w) => w.length >= MIN_QUERY_LENGTH);
  return [...new Set(words)];
}

/** Text with Markdown marks removed, for snippets. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/\*\*|\*|`/g, "")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/^\s*\|?\s*:?-{3,}.*$/gm, "")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Cuts about `size` characters of `text` around the first place one of the
 * words appears, on word boundaries, with "…" where text was left out.
 */
export function snippetAround(
  text: string,
  words: string[],
  size = 160,
): string {
  const plain = plainText(text);
  const lower = normalize(plain);
  // normalize() keeps one character per character for these texts once the
  // spaces are collapsed, so positions match closely enough for a cut.
  let at = -1;
  for (const word of words) {
    const i = lower.indexOf(word);
    if (i >= 0 && (at < 0 || i < at)) at = i;
  }
  if (plain.length <= size) return plain;
  let start = Math.max(0, (at < 0 ? 0 : at) - Math.floor(size / 3));
  let end = Math.min(plain.length, start + size);
  start = Math.max(0, end - size);
  if (start > 0) {
    const space = plain.indexOf(" ", start);
    if (space >= 0 && space < start + 20) start = space + 1;
  }
  if (end < plain.length) {
    const space = plain.lastIndexOf(" ", end);
    if (space > start + size / 2) end = space;
  }
  return `${start > 0 ? "…" : ""}${plain.slice(start, end)}${end < plain.length ? "…" : ""}`;
}

/**
 * Finds the topics that contain every word of the query, best first. A word
 * counts when a field contains it (so "mito" finds mitochondria). Titles and
 * headings weigh more than lesson text, and the whole phrase scores a bonus.
 */
export function searchTopics(
  docs: SearchDoc[],
  query: string,
  limit = 30,
): SearchHit[] {
  const words = queryWords(query);
  if (words.length === 0) return [];
  const phrase = normalize(query);
  const hits: SearchHit[] = [];

  for (const doc of docs) {
    const fields = doc.fields.map((field) => ({
      field,
      text: normalize(field.text),
    }));
    const found = new Set<string>();
    let score = 0;
    let best: { field: SearchField; weight: number } | undefined;

    for (const { field, text } of fields) {
      let weight = 0;
      for (const word of words) {
        if (!text.includes(word)) continue;
        found.add(word);
        // Whole-word matches count more than a word inside another word.
        const whole = new RegExp(`(^|[^\\p{L}\\p{N}])${escape(word)}`, "u");
        weight += WEIGHT[field.kind] * (whole.test(text) ? 2 : 1);
      }
      if (words.length > 1 && text.includes(phrase)) {
        weight += WEIGHT[field.kind] * 3;
      }
      score += weight;
      if (weight > 0 && field.kind !== "title") {
        if (!best || weight > best.weight) best = { field, weight };
      }
    }

    if (found.size < words.length) continue;
    hits.push({
      topicId: doc.topicId,
      subjectId: doc.subjectId,
      title: doc.title,
      place: doc.place,
      score,
      snippet: best ? snippetAround(best.field.text, words) : undefined,
      part: best?.field.part,
    });
  }

  return hits
    .sort((a, b) => b.score - a.score || a.topicId.localeCompare(b.topicId))
    .slice(0, limit);
}

/**
 * Splits text into pieces, marking the pieces that match a query word, so a
 * snippet can show the matches highlighted.
 */
export function markMatches(
  text: string,
  words: string[],
): { text: string; match: boolean }[] {
  if (words.length === 0) return [{ text, match: false }];
  const lower = text.toLowerCase();
  const pieces: { text: string; match: boolean }[] = [];
  let i = 0;
  let plainStart = 0;
  while (i < text.length) {
    const word = words.find((w) => lower.startsWith(w, i));
    if (word) {
      if (i > plainStart) {
        pieces.push({ text: text.slice(plainStart, i), match: false });
      }
      pieces.push({ text: text.slice(i, i + word.length), match: true });
      i += word.length;
      plainStart = i;
    } else {
      i += 1;
    }
  }
  if (plainStart < text.length) {
    pieces.push({ text: text.slice(plainStart), match: false });
  }
  return pieces;
}

function escape(word: string): string {
  return word.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");
}
