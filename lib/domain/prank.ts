/**
 * The fake "you got 0%" prank (PLAN 3.13): after a great quiz, now and
 * then, the result first shows 0% for a moment, then "just kidding" with
 * the real score and confetti. Pure: the caller passes the score, the
 * time, when it last played and a random source.
 */

/** A quiz scoring at least this is great enough to prank. */
export const PRANK_MIN_SCORE = 0.9;
/** The chance a great quiz gets pranked. */
export const PRANK_CHANCE = 0.15;
/** At least this long between two pranks, so it stays rare. */
export const PRANK_GAP_MS = 3 * 86_400_000;
/** How long the fake 0% shows before the reveal. */
export const PRANK_FAKE_MS = 2_000;
/** Where the device keeps when the prank last played. */
export const PRANK_KEY = "lumio.prank";

export function shouldPrank(
  score: number,
  now: number,
  lastPrankAt: number | undefined,
  random: () => number,
): boolean {
  if (score < PRANK_MIN_SCORE) return false;
  if (lastPrankAt !== undefined && now - lastPrankAt < PRANK_GAP_MS) {
    return false;
  }
  return random() < PRANK_CHANCE;
}

/** The saved time of the last prank, or undefined if missing or broken. */
export function parseLastPrank(saved: string | null): number | undefined {
  const at = Number(saved);
  return saved && Number.isFinite(at) ? at : undefined;
}
