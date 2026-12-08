/**
 * Tap-to-name lesson pictures (docs/PLAN.md 3.12). A figure can list the
 * labels the learner can practise naming; each label is one or more of the
 * SVG's own <text> elements (a label may wrap over stacked lines, like
 * "Yellow" above "spot"). Pure, so content:check and the page agree.
 */

export type SvgText = {
  /** Position among the SVG's <text> elements, in document order. */
  index: number;
  text: string;
  x: number;
  y: number;
  anchor: string;
};

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
};

function attr(attrs: string, name: string): string | undefined {
  return new RegExp(`\\s${name}="([^"]*)"`).exec(attrs)?.[1];
}

/** The SVG's <text> elements, in document order. */
export function svgTexts(svg: string): SvgText[] {
  const texts: SvgText[] = [];
  for (const m of svg.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/g)) {
    const [, attrs, raw] = m;
    texts.push({
      index: texts.length,
      text: raw
        .replace(/<[^>]+>/g, "")
        .replace(/&[a-z#0-9]+;/g, (e) => ENTITIES[e] ?? e)
        .replace(/\s+/g, " ")
        .trim(),
      x: Number(attr(attrs, "x") ?? 0),
      y: Number(attr(attrs, "y") ?? 0),
      anchor: attr(attrs, "text-anchor") ?? "start",
    });
  }
  return texts;
}

/** Joins wrapped lines: "Micro-" + "nucleus" reads "Micronucleus". */
function join(a: string, b: string): string {
  return a.endsWith("-") ? `${a.slice(0, -1)}${b}` : `${a} ${b}`;
}

/** Most a wrapped line may sit below the one before (SVG units). */
const LINE_GAP = { min: 8, max: 20 };

/**
 * The <text> elements that spell a label: one element, or a first line and
 * the lines stacked right under it (same x and anchor, one line lower).
 * Undefined when the label isn't in the drawing.
 */
export function findLabel(
  texts: readonly SvgText[],
  label: string,
): number[] | undefined {
  const want = label.replace(/\s+/g, " ").trim();
  for (const first of texts) {
    const head = first.text.endsWith("-")
      ? first.text.slice(0, -1)
      : first.text;
    if (!head || !want.startsWith(head)) continue;
    const picked = [first];
    let spelled = first.text;
    while (spelled.length < want.length) {
      const prev = picked[picked.length - 1];
      const next = texts.find(
        (t) =>
          !picked.includes(t) &&
          t.anchor === prev.anchor &&
          Math.abs(t.x - prev.x) <= 2 &&
          t.y - prev.y >= LINE_GAP.min &&
          t.y - prev.y <= LINE_GAP.max &&
          want.startsWith(join(spelled, t.text)),
      );
      if (!next) break;
      picked.push(next);
      spelled = join(spelled, next.text);
    }
    if (spelled === want) return picked.map((t) => t.index);
  }
  return undefined;
}

export type FigurePart = { label: string; texts: number[] };

/** Each label with its text elements; labels not found are left out. */
export function figureParts(
  svg: string,
  labels: readonly string[],
): FigurePart[] {
  const texts = svgTexts(svg);
  return labels.flatMap((label) => {
    const found = findLabel(texts, label);
    return found ? [{ label, texts: found }] : [];
  });
}
