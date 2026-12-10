"use client";

import { useEffect, useState } from "react";

import { localDate } from "@/lib/domain/dates";
import { upsideDown } from "@/lib/domain/eggs";

/** Where the device remembers the day the learner flipped the app back. */
const KEY = "lumio.flipBack";
/**
 * The learner's zone (CLAUDE.md). Layouts never await data, so this uses
 * the default rather than reading `profile.time_zone`.
 */
const ZONE = "Europe/Oslo";

function flippedBackOn(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/**
 * April Fools' Day (PLAN 3.13): on the learner's April 1 the whole app is
 * upside down (`html.upside-down` in app/globals.css), with an upright
 * button to flip it back for the rest of the day.
 */
export function AprilFlip() {
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const check = () =>
      setFlipped(upsideDown(new Date(), ZONE, flippedBackOn()));
    check();
    // Midnight can pass while the app is open.
    const timer = setInterval(check, 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("upside-down", flipped);
  }, [flipped]);

  if (!flipped) return null;
  return (
    <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <button
        type="button"
        onClick={() => {
          try {
            localStorage.setItem(KEY, localDate(new Date(), ZONE));
          } catch {
            // Without storage it still flips back until the next visit.
          }
          setFlipped(false);
        }}
        className="no-daisy bg-accent text-accent-contrast shadow-card min-h-12 rounded-full px-6 font-bold transition-transform active:scale-95"
      >
        Happy April 1st! Flip me back
      </button>
    </div>
  );
}
