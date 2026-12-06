/**
 * Confetti pieces for a celebration (PLAN 3.7). Pure: given a random
 * source, returns where each piece starts, how it falls and its hue, so
 * the component only draws them. Hues spread around the learner's accent.
 */
export type ConfettiPiece = {
  /** Start position across the screen, 0 to 100 (%). */
  left: number;
  /** Seconds before it starts falling. */
  delay: number;
  /** Seconds the fall takes. */
  duration: number;
  /** Sideways drift at the end, in px. */
  drift: number;
  /** Spin at the end, in degrees. */
  spin: number;
  /** OKLCH hue. */
  hue: number;
  shape: "dot" | "strip";
};

export function confettiPieces(
  count: number,
  accentHue: number,
  random: () => number,
): ConfettiPiece[] {
  return Array.from({ length: count }, () => ({
    left: random() * 100,
    delay: random() * 0.4,
    duration: 1.6 + random() * 1.2,
    drift: (random() - 0.5) * 160,
    spin: (random() - 0.5) * 720,
    hue: (accentHue + Math.floor(random() * 5) * 72) % 360,
    shape: random() < 0.5 ? "dot" : "strip",
  }));
}

/** Topics already celebrated on this device, so confetti plays once. */
export const CELEBRATED_KEY = "lumio.celebrated";

export function parseCelebrated(raw: string | null): Set<string> {
  try {
    const list: unknown = JSON.parse(raw ?? "[]");
    return new Set(
      Array.isArray(list) ? list.filter((v) => typeof v === "string") : [],
    );
  } catch {
    return new Set();
  }
}
