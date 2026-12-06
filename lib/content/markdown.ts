/**
 * A small Markdown reader for content text (explanations, solutions,
 * question explanations). It understands only what content/PROMPT.md
 * allows, and returns plain data that components render as React elements,
 * so content can never inject HTML:
 *
 * - paragraphs, separated by blank lines;
 * - bullet lists (`- ` or `* `) and numbered lists (`1. `);
 * - tables: a header row, a `|---|` separator row, then body rows;
 * - inline **bold** and *italic*. Underscores are left alone (V_m).
 *
 * A line break inside a paragraph is kept as a space.
 */

export type Inline =
  | { kind: "text"; text: string }
  | { kind: "strong"; children: Inline[] }
  | { kind: "em"; children: Inline[] };

export type Block =
  | { kind: "paragraph"; children: Inline[] }
  | { kind: "list"; ordered: boolean; start: number; items: Inline[][] }
  | { kind: "table"; header: Inline[][]; rows: Inline[][][] };

const BULLET = /^[-*]\s+/;
const NUMBERED = /^(\d+)\.\s+/;
const TABLE_SEPARATOR = /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$/;

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  const chunks = source
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  for (const chunk of chunks) {
    const lines = chunk.split("\n").map((line) => line.trim());
    if (
      lines.length >= 2 &&
      lines[0].startsWith("|") &&
      TABLE_SEPARATOR.test(lines[1])
    ) {
      blocks.push({
        kind: "table",
        header: splitRow(lines[0]).map(parseInline),
        rows: lines.slice(2).map((row) => splitRow(row).map(parseInline)),
      });
    } else if (lines.every((line) => BULLET.test(line))) {
      blocks.push({
        kind: "list",
        ordered: false,
        start: 1,
        items: lines.map((line) => parseInline(line.replace(BULLET, ""))),
      });
    } else if (lines.every((line) => NUMBERED.test(line))) {
      blocks.push({
        kind: "list",
        ordered: true,
        start: Number(NUMBERED.exec(lines[0])![1]),
        items: lines.map((line) => parseInline(line.replace(NUMBERED, ""))),
      });
    } else {
      blocks.push({
        kind: "paragraph",
        children: parseInline(lines.join(" ")),
      });
    }
  }
  return blocks;
}

function splitRow(row: string): string[] {
  return row
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

/** Inline text with **bold** and *italic*, which may nest one level. */
export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let plain = "";
  let i = 0;
  const flush = () => {
    if (plain) out.push({ kind: "text", text: plain });
    plain = "";
  };

  while (i < text.length) {
    if (text.startsWith("**", i)) {
      const end = text.indexOf("**", i + 2);
      if (end > i + 2) {
        flush();
        out.push({
          kind: "strong",
          children: parseInline(text.slice(i + 2, end)),
        });
        i = end + 2;
        continue;
      }
    } else if (text[i] === "*" && text[i + 1] !== " ") {
      const end = findClosingStar(text, i + 1);
      if (end > i + 1) {
        flush();
        out.push({ kind: "em", children: parseInline(text.slice(i + 1, end)) });
        i = end + 1;
        continue;
      }
    }
    plain += text[i];
    i += 1;
  }
  flush();
  return out;
}

/** The next single `*` (not part of `**`) that can close an italic. */
function findClosingStar(text: string, from: number): number {
  for (let j = from; j < text.length; j += 1) {
    if (text[j] !== "*") continue;
    if (text[j + 1] === "*") {
      j += 1;
      continue;
    }
    if (text[j - 1] !== " ") return j;
  }
  return -1;
}
