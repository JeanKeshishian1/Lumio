/**
 * Audio mode (docs/PLAN.md 3.12): turns lesson Markdown into text that the
 * browser's own speech voice reads well, and cuts it into short pieces.
 * Pure, so it is tested without a browser. Speaking itself uses the free
 * Web Speech API in the browser (`lib/audio/speaker.ts`); no paid service.
 */
import { parseMarkdown, type Block, type Inline } from "@/lib/content/markdown";

/** Symbols the voice would skip or misread, and what to say instead. */
const SAY: [RegExp, string][] = [
  [/⇌/g, " in equilibrium with "],
  [/→|->/g, " gives "],
  [/←/g, " from "],
  [/×/g, " times "],
  [/÷/g, " divided by "],
  [/≈/g, " about "],
  [/≤/g, " at most "],
  [/≥/g, " at least "],
  [/±/g, " plus or minus "],
  [/°C/g, " degrees Celsius"],
  [/°/g, " degrees"],
  [/α/g, "alpha"],
  [/β/g, "beta"],
  [/γ/g, "gamma"],
  [/Δ/g, "delta "],
  [/μ/g, "micro"],
  [/π/g, "pi"],
  [/_/g, " "],
];

const SUB = "₀₁₂₃₄₅₆₇₈₉";
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** Makes one line of content text easy to speak. */
export function speakable(text: string): string {
  let out = text;
  // Charges first, while they are still superscripts: e⁻, Fe³⁺.
  out = out.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)⁺/g, (_, n: string) =>
    n ? ` ${toDigits(n)} plus` : " plus",
  );
  out = out.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)⁻/g, (_, n: string) =>
    n ? ` ${toDigits(n)} minus` : " minus",
  );
  out = toDigits(out);
  for (const [pattern, words] of SAY) out = out.replace(pattern, words);
  return out
    .replace(/\s+([.,;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function toDigits(text: string): string {
  return text.replace(/[₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => {
    const sub = SUB.indexOf(c);
    return String(sub >= 0 ? sub : SUP.indexOf(c));
  });
}

function inlineText(nodes: Inline[]): string {
  return nodes
    .map((node) =>
      node.kind === "text" ? node.text : inlineText(node.children),
    )
    .join("");
}

/** Ends a spoken line with a full stop, so the voice pauses after it. */
function sentence(text: string): string {
  const t = text.trim();
  if (!t) return "";
  return /[.!?:]$/.test(t) ? t : `${t}.`;
}

function blockLines(block: Block): string[] {
  switch (block.kind) {
    case "paragraph":
      return [inlineText(block.children)];
    case "list":
      return block.items.map(inlineText);
    case "table": {
      // Read each row as "Header: cell" pairs, so a table makes sense aloud.
      const header = block.header.map(inlineText);
      return block.rows.map((row) =>
        row
          .map((cell, i) => {
            const value = inlineText(cell).trim();
            const name = header[i]?.trim();
            if (!value) return "";
            return i === 0 || !name ? value : `${name}: ${value}`;
          })
          .filter(Boolean)
          .join(", "),
      );
    }
  }
}

/** Lesson Markdown as plain, speakable sentences. */
export function spokenMarkdown(source: string): string {
  return parseMarkdown(source)
    .flatMap(blockLines)
    .map((line) => sentence(speakable(line)))
    .filter(Boolean)
    .join(" ");
}

/** Joins a heading and its text, with a pause between them. */
export function spokenPart(heading: string, body: string): string {
  return `${sentence(speakable(heading))} ${spokenMarkdown(body)}`.trim();
}

/** Longest piece handed to the voice at once; some browsers stop long ones. */
export const MAX_CHUNK = 220;

/**
 * Cuts text into pieces of at most `max` characters, at sentence ends where
 * possible, then at commas, then at spaces.
 */
export function chunkText(text: string, max = MAX_CHUNK): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) ?? [];
  const chunks: string[] = [];
  let current = "";
  const push = (piece: string) => {
    const p = piece.trim();
    if (p) chunks.push(p);
  };
  for (const raw of sentences) {
    const s = raw.trim();
    if (!s) continue;
    if (s.length > max) {
      push(current);
      current = "";
      for (const part of splitLong(s, max)) push(part);
      continue;
    }
    if (current && current.length + 1 + s.length > max) {
      push(current);
      current = s;
    } else {
      current = current ? `${current} ${s}` : s;
    }
  }
  push(current);
  return chunks;
}

function splitLong(text: string, max: number): string[] {
  const parts: string[] = [];
  let rest = text;
  while (rest.length > max) {
    let cut = rest.lastIndexOf(", ", max);
    if (cut < max / 3) cut = rest.lastIndexOf(" ", max);
    if (cut <= 0) cut = max;
    parts.push(rest.slice(0, cut + 1).trim());
    rest = rest.slice(cut + 1).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

/** Speeds the learner can pick, slowest first. */
export const RATES = [0.8, 1, 1.2, 1.4] as const;
export type Rate = (typeof RATES)[number];

/** The next speed after `rate`, wrapping round to the slowest. */
export function nextRate(rate: number): Rate {
  const i = RATES.findIndex((r) => r === rate);
  return RATES[(i + 1) % RATES.length];
}

/** A saved speed, or 1 when nothing valid is saved. */
export function parseRate(raw: string | null): Rate {
  const n = Number(raw);
  return RATES.find((r) => r === n) ?? 1;
}

type VoiceLike = { lang: string; localService: boolean; default: boolean };

/**
 * The best English voice: British or American first, then any English one;
 * voices on the device before network ones (they work offline and cost
 * nothing). Undefined lets the browser use its default.
 */
export function pickVoice<V extends VoiceLike>(voices: V[]): V | undefined {
  const score = (v: V) => {
    const lang = v.lang.toLowerCase().replace("_", "-");
    if (!lang.startsWith("en")) return -1;
    let s = 1;
    if (lang === "en-gb" || lang === "en-us") s += 4;
    if (v.localService) s += 2;
    if (v.default) s += 1;
    return s;
  };
  let best: V | undefined;
  for (const v of voices) {
    if (score(v) >= 0 && (!best || score(v) > score(best))) best = v;
  }
  return best;
}
