"use client";

import { useEffect, type CSSProperties } from "react";

import { buzz } from "@/lib/feel/haptics";

import type { ConfettiPiece } from "@/lib/learn/confetti";

/**
 * A burst of pastel confetti falling over the page. Purely decorative:
 * hidden from screen readers, never blocks taps, and callers skip it when
 * the learner prefers reduced motion. Each piece takes its color from the
 * accent tokens at its own hue.
 */
export function Confetti({ pieces }: { pieces: ConfettiPiece[] }) {
  // A happy buzz on phones that vibrate, once per burst.
  useEffect(() => buzz("celebrate"), []);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {pieces.map((piece, i) => (
        <span
          key={i}
          data-accent-scope
          className={`confetti-piece bg-accent absolute -top-4 ${
            piece.shape === "dot"
              ? "size-2.5 rounded-full"
              : "h-3.5 w-1.5 rounded-sm"
          }`}
          style={
            {
              "--accent-h": piece.hue,
              "--drift": `${piece.drift}px`,
              "--spin": `${piece.spin}deg`,
              left: `${piece.left}%`,
              animationDelay: `${piece.delay}s`,
              animationDuration: `${piece.duration}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
