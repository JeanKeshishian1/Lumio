/**
 * Small, dependency-free color math for the theme: OKLCH to sRGB and WCAG
 * contrast. Used by tests to prove every accent hue keeps AA contrast, and by
 * the accent picker to draw swatches.
 */

export type Oklch = { l: number; c: number; h: number };
export type Rgb = { r: number; g: number; b: number };

const EPSILON = 1e-4;

/** OKLCH to linear-light sRGB (channels may fall outside 0..1). */
export function oklchToLinearRgb({ l, c, h }: Oklch): Rgb {
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr);
  const b = c * Math.sin(hr);

  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return {
    r: 4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    g: -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    b: -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  };
}

/** True when the color can be shown in sRGB without clipping. */
export function isInSrgbGamut(color: Oklch): boolean {
  const { r, g, b } = oklchToLinearRgb(color);
  return [r, g, b].every((v) => v >= -EPSILON && v <= 1 + EPSILON);
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** sRGB transfer function, linear 0..1 to gamma-encoded 0..1. */
function encode(v: number): number {
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
}

/** OKLCH to gamma-encoded sRGB 0..255, clipped like browsers do. */
export function oklchToSrgb(color: Oklch): Rgb {
  const { r, g, b } = oklchToLinearRgb(color);
  const to255 = (v: number) => Math.round(encode(clamp01(v)) * 255);
  return { r: to255(r), g: to255(g), b: to255(b) };
}

/** WCAG 2 relative luminance of an OKLCH color (after clipping to sRGB). */
export function relativeLuminance(color: Oklch): number {
  const { r, g, b } = oklchToLinearRgb(color);
  return 0.2126 * clamp01(r) + 0.7152 * clamp01(g) + 0.0722 * clamp01(b);
}

/** WCAG 2 contrast ratio between two colors, from 1 to 21. */
export function contrastRatio(a: Oklch, b: Oklch): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** CSS string for a color, e.g. `oklch(0.8 0.09 285)`. */
export function toCss({ l, c, h }: Oklch): string {
  return `oklch(${l} ${c} ${h})`;
}

/** Hex string for a color, e.g. `#bcb4f4`, for places CSS can't reach. */
export function toHex(color: Oklch): string {
  const { r, g, b } = oklchToSrgb(color);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
