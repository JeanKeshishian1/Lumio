"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import {
  PRANK_FAKE_MS,
  PRANK_KEY,
  parseLastPrank,
  shouldPrank,
} from "@/lib/domain/prank";

/** off: no prank; fake: showing 0%; reveal: "just kidding". */
export type PrankPhase = "off" | "fake" | "reveal";

/**
 * The fake 0% prank on a quiz result (PLAN 3.13). Decides once per finished
 * quiz, before the result paints, so the real score never flashes first.
 * Returns the phase and a reset for when a new quiz starts.
 */
export function usePrank(
  finished: boolean,
  score: number,
): [PrankPhase, () => void] {
  const [phase, setPhase] = useState<PrankPhase>("off");
  const decided = useRef(false);

  useLayoutEffect(() => {
    if (!finished || decided.current) return;
    decided.current = true;
    const now = Date.now();
    let last: number | undefined;
    try {
      last = parseLastPrank(localStorage.getItem(PRANK_KEY));
    } catch {
      last = undefined;
    }
    if (!shouldPrank(score, now, last, Math.random)) return;
    try {
      localStorage.setItem(PRANK_KEY, String(now));
    } catch {
      // Without storage the prank still plays; it just can't space itself.
    }
    // Starting the prank in response to the quiz finishing.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPhase("fake");
  }, [finished, score]);

  useEffect(() => {
    if (phase !== "fake") return;
    const reveal = setTimeout(() => setPhase("reveal"), PRANK_FAKE_MS);
    return () => clearTimeout(reveal);
  }, [phase]);

  const reset = () => {
    decided.current = false;
    setPhase("off");
  };
  return [phase, reset];
}
