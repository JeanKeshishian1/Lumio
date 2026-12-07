import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { contrastRatio, isInSrgbGamut, type Oklch } from "./color";

/**
 * Proves the tokens in app/globals.css keep WCAG AA contrast in light and
 * dark mode for every possible accent hue, so the custom hue slider can never
 * produce unreadable text.
 */

type Mode = "light" | "dark";
type Token = Record<Mode, { l: number; c: number; h: number | "accent" }>;

const css = readFileSync(
  fileURLToPath(new URL("../../app/globals.css", import.meta.url)),
  "utf8",
).replace(/\s+/g, " ");

const OKLCH = String.raw`oklch\(([\d.]+) ([\d.]+) (var\(--accent-h\)|[\d.]+)\)`;
const TOKEN = new RegExp(
  String.raw`--([\w-]+): light-dark\( ?${OKLCH}, ?${OKLCH} ?\);`,
  "g",
);

/** A token with one value for both modes, such as the figure colors. */
const PLAIN = new RegExp(String.raw`--([\w-]+): ${OKLCH};`, "g");

function parseTokens(): Map<string, Token> {
  const tokens = new Map<string, Token>();
  for (const m of css.matchAll(PLAIN)) {
    const side = {
      l: Number(m[2]),
      c: Number(m[3]),
      h: m[4].startsWith("var") ? ("accent" as const) : Number(m[4]),
    };
    tokens.set(m[1], { light: side, dark: side });
  }
  for (const m of css.matchAll(TOKEN)) {
    const side = (l: string, c: string, h: string) => ({
      l: Number(l),
      c: Number(c),
      h: h.startsWith("var") ? ("accent" as const) : Number(h),
    });
    tokens.set(m[1], {
      light: side(m[2], m[3], m[4]),
      dark: side(m[5], m[6], m[7]),
    });
  }
  return tokens;
}

const tokens = parseTokens();

function color(name: string, mode: Mode, accentHue: number): Oklch {
  const token = tokens.get(name);
  if (!token) throw new Error(`Token --${name} not found in globals.css`);
  const { l, c, h } = token[mode];
  return { l, c, h: h === "accent" ? accentHue : h };
}

/** [foreground, background] pairs that carry text and must reach 4.5:1. */
const TEXT_PAIRS: [string, string][] = [
  ["text", "bg"],
  ["text", "surface"],
  ["text", "surface-sunken"],
  ["text", "accent-soft"],
  ["muted", "bg"],
  ["muted", "surface"],
  ["muted", "surface-sunken"],
  ["accent-contrast", "accent"],
  ["accent-strong", "bg"],
  ["accent-strong", "surface"],
  ["accent-strong", "accent-soft"],
  ["success", "bg"],
  ["success", "surface"],
  ["success", "success-soft"],
  ["warn", "bg"],
  ["warn", "surface"],
  ["warn", "warn-soft"],
  ["danger", "bg"],
  ["danger", "surface"],
  ["danger", "danger-soft"],
];

const FIG_FILLS = ["rose", "peach", "butter", "mint", "sky", "lilac"];
const FIG_INKS = ["rose-ink", "sky-ink", "mint-ink", "lilac-ink"];

/**
 * Figures always sit on a light panel (globals.css .figure-art), so they are
 * checked against light-mode text and surface only. Labels may sit on a
 * pastel fill (4.5:1); colored lines are graphics, WCAG 1.4.11 asks for 3:1.
 */
const FIGURE_PAIRS: [string, string, number][] = [
  ...FIG_FILLS.map((f): [string, string, number] => ["text", `fig-${f}`, 4.5]),
  ...FIG_INKS.map((i): [string, string, number] => [`fig-${i}`, "surface", 3]),
];

/** Streak art: graphics (WCAG 1.4.11, 3:1) against what they sit on. */
const ART_PAIRS: [string, string][] = [
  ["flame", "flame-glow"],
  ["flame", "surface"],
  ["ice", "surface"],
  ["ice", "ice-soft"],
];

const MODES: Mode[] = ["light", "dark"];
const HUES = Array.from({ length: 360 }, (_, h) => h);

describe("theme tokens", () => {
  it("parses every token from globals.css", () => {
    for (const [fg, bg] of TEXT_PAIRS) {
      expect(tokens.has(fg), fg).toBe(true);
      expect(tokens.has(bg), bg).toBe(true);
    }
  });

  it.each(MODES)("keeps AA text contrast for every accent hue (%s)", (mode) => {
    const failures: string[] = [];
    for (const hue of HUES) {
      for (const [fg, bg] of TEXT_PAIRS) {
        const ratio = contrastRatio(color(fg, mode, hue), color(bg, mode, hue));
        if (ratio < 4.5)
          failures.push(`${fg} on ${bg} at hue ${hue}: ${ratio.toFixed(2)}`);
      }
    }
    expect(failures).toEqual([]);
  });

  it("keeps figure labels and lines readable on the light panel", () => {
    const failures: string[] = [];
    for (const [fg, bg, min] of FIGURE_PAIRS) {
      const ratio = contrastRatio(color(fg, "light", 0), color(bg, "light", 0));
      if (ratio < min) failures.push(`${fg} on ${bg}: ${ratio.toFixed(2)}`);
    }
    expect(failures).toEqual([]);
  });

  it.each(MODES)("keeps streak art visible (%s)", (mode) => {
    const failures: string[] = [];
    for (const [fg, bg] of ART_PAIRS) {
      const ratio = contrastRatio(color(fg, mode, 0), color(bg, mode, 0));
      if (ratio < 3) failures.push(`${fg} on ${bg}: ${ratio.toFixed(2)}`);
    }
    expect(failures).toEqual([]);
  });

  it.each(MODES)("keeps every color inside the sRGB gamut (%s)", (mode) => {
    const failures: string[] = [];
    for (const name of tokens.keys()) {
      for (const hue of HUES) {
        if (!isInSrgbGamut(color(name, mode, hue)))
          failures.push(`${name} at hue ${hue}`);
      }
    }
    expect(failures).toEqual([]);
  });
});
