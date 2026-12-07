/**
 * Rules for the line-art figures under content/figures/ (docs/PLAN.md 3.1).
 *
 * Figures are inlined into the page, so they can use the theme's CSS
 * variables and follow light/dark mode and the accent. That also means they
 * must be plain drawings: no scripts, no external files, no colors of their
 * own. Colors come only from the classes below, which app/globals.css maps to
 * the --fig-* tokens.
 */

/** Classes a figure may use; each one is styled in app/globals.css. */
export const FIGURE_CLASSES = [
  // Pastel fills (shapes keep their outline).
  "rose",
  "peach",
  "butter",
  "mint",
  "sky",
  "lilac",
  "surface",
  // Vessels and tubes: a wide outline stroke ("tube"), then the same path
  // again with a narrower pastel stroke ("tube-rose", ...) on top.
  "tube",
  "tube-rose",
  "tube-peach",
  "tube-butter",
  "tube-mint",
  "tube-sky",
  "tube-lilac",
  // Colored lines and arrowheads, strong enough to see on the card.
  "rose-ink",
  "sky-ink",
  "mint-ink",
  "lilac-ink",
  // Solid fill in the text color (dots, arrowheads).
  "ink",
  // Line styles.
  "thin",
  "bold",
  "lead",
  "dash",
  "no-line",
  // Text styles.
  "small",
  "muted",
  "plain",
] as const;

/** Most figures one topic may show, so pictures stay few and useful. */
export const MAX_FIGURES_PER_TOPIC = 3;

/** Largest figure file, in bytes. Line art stays small. */
export const MAX_FIGURE_BYTES = 24_000;

const FORBIDDEN_TAGS = [
  "script",
  "style",
  "foreignObject",
  "image",
  "iframe",
  "use",
  "a",
];

/** Problems with one figure's SVG source, as messages ready to print. */
export function lintFigureSvg(svg: string): string[] {
  const problems: string[] = [];
  const root = svg.match(/<svg\b[^>]*>/);
  if (!root) return ["has no <svg> element"];
  if (!/\sviewBox="[\d.\s-]+"/.test(root[0])) problems.push("needs a viewBox");
  if (/\s(width|height)=/.test(root[0])) {
    problems.push("root <svg> must not set width or height (it scales)");
  }
  if (new TextEncoder().encode(svg).length > MAX_FIGURE_BYTES) {
    problems.push(`is larger than ${MAX_FIGURE_BYTES} bytes`);
  }
  for (const tag of FORBIDDEN_TAGS) {
    if (new RegExp(`<${tag}[\\s/>]`, "i").test(svg)) {
      problems.push(`must not use <${tag}>`);
    }
  }
  if (/\son[a-z]+\s*=/i.test(svg))
    problems.push("must not have event handlers");
  if (/\s(xlink:)?href\s*=/.test(svg)) problems.push("must not link anywhere");
  if (/\sstroke-width\s*=/.test(svg)) {
    problems.push("must not set stroke-width (the CSS wins); use classes");
  }
  if (/\sstyle\s*=/.test(svg)) problems.push("must not use style attributes");
  if (/\sid\s*=/.test(svg)) {
    problems.push("must not use id attributes (they clash once inlined)");
  }
  if (/\s(fill|stroke|color|stop-color)\s*=\s*"(?!none")/.test(svg)) {
    problems.push(
      'must not set its own colors; use classes (fill="none" is fine)',
    );
  }
  if (/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|oklch\(/i.test(svg)) {
    problems.push("must not contain color values");
  }
  const allowed = new Set<string>(FIGURE_CLASSES);
  for (const m of svg.matchAll(/\sclass="([^"]*)"/g)) {
    for (const name of m[1].split(/\s+/).filter(Boolean)) {
      if (!allowed.has(name)) {
        problems.push(`uses unknown class "${name}"`);
        allowed.add(name); // report each unknown class once
      }
    }
  }
  return problems;
}

/**
 * Readies a figure for inlining: drops the XML prolog and comments and hides
 * the drawing itself from screen readers, since the wrapper carries the alt.
 */
export function prepareFigureSvg(svg: string): string {
  return svg
    .replace(/<\?xml[^>]*\?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<svg\b/, '<svg aria-hidden="true" focusable="false"')
    .trim();
}
