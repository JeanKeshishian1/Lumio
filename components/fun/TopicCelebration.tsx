"use client";

import { useEffect, useState } from "react";

import {
  CELEBRATED_KEY,
  confettiPieces,
  parseCelebrated,
  type ConfettiPiece,
} from "@/lib/learn/confetti";

import { Confetti } from "./Confetti";

/**
 * Plays confetti the first time a completed topic is seen on this device
 * (PLAN 3.1: completion fills the checkbox with confetti). Nothing plays
 * when the learner prefers reduced motion.
 */
export function TopicCelebration({ topicId }: { topicId: string }) {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    const celebrated = parseCelebrated(localStorage.getItem(CELEBRATED_KEY));
    if (celebrated.has(topicId)) return;
    celebrated.add(topicId);
    localStorage.setItem(CELEBRATED_KEY, JSON.stringify([...celebrated]));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const hue = Number(
      getComputedStyle(document.documentElement).getPropertyValue("--accent-h"),
    );
    // Starting a one-off animation in response to the page loading.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPieces(
      confettiPieces(70, Number.isFinite(hue) ? hue : 290, Math.random),
    );
    const done = setTimeout(() => setPieces([]), 3500);
    return () => clearTimeout(done);
  }, [topicId]);

  return pieces.length ? <Confetti pieces={pieces} /> : null;
}
