"use client";

import { useEffect, useState } from "react";

import { SEEN_KEY, parseSeen, whatsNew } from "@/lib/learn/celebrate";
import { confettiPieces, type ConfettiPiece } from "@/lib/learn/confetti";

import { Confetti } from "./Confetti";

/**
 * Celebrates a level-up or a new badge once per device (PLAN 3.7): a
 * short message, and confetti unless the learner prefers reduced motion.
 */
export function AchievementCelebration({
  level,
  badges,
}: {
  level: number;
  /** Earned badges, as id and title. */
  badges: { id: string; title: string }[];
}) {
  const [message, setMessage] = useState<string>();
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);
  const key = `${level}:${badges.map((b) => b.id).join(",")}`;

  useEffect(() => {
    const now = { level, badges: badges.map((b) => b.id) };
    const news = whatsNew(parseSeen(localStorage.getItem(SEEN_KEY)), now);
    localStorage.setItem(SEEN_KEY, JSON.stringify(now));
    const titles = badges
      .filter((b) => news.badges.includes(b.id))
      .map((b) => b.title);
    const parts = [
      news.levelUp ? `Level ${news.levelUp}!` : undefined,
      titles.length
        ? `New badge${titles.length > 1 ? "s" : ""}: ${titles.join(", ")}`
        : undefined,
    ].filter(Boolean);
    if (parts.length === 0) return;

    // Showing a one-off celebration in response to the page loading.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMessage(parts.join(" "));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const hue = Number(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--accent-h",
        ),
      );
      setPieces(
        confettiPieces(80, Number.isFinite(hue) ? hue : 290, Math.random),
      );
    }
    const done = setTimeout(() => setPieces([]), 3500);
    return () => clearTimeout(done);
    // `key` sums up level and badges, so this runs when either changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <>
      {pieces.length ? <Confetti pieces={pieces} /> : null}
      <div role="status" aria-live="polite">
        {message ? (
          <p className="bg-accent text-accent-contrast rounded-card p-4 text-center font-bold">
            {message}
          </p>
        ) : null}
      </div>
    </>
  );
}
