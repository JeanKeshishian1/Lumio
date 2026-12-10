"use client";

import { useEffect, useState } from "react";

import { confettiPieces, type ConfettiPiece } from "@/lib/learn/confetti";

import { Confetti } from "./Confetti";

/**
 * One burst of confetti when it mounts, in the learner's accent hues.
 * Nothing plays when the learner prefers reduced motion.
 */
export function BurstOfConfetti({ count = 80 }: { count?: number }) {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hue = Number(
      getComputedStyle(document.documentElement).getPropertyValue("--accent-h"),
    );
    // Starting a one-off animation when the burst appears.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPieces(
      confettiPieces(count, Number.isFinite(hue) ? hue : 290, Math.random),
    );
    const done = setTimeout(() => setPieces([]), 3500);
    return () => clearTimeout(done);
  }, [count]);

  return pieces.length ? <Confetti pieces={pieces} /> : null;
}
