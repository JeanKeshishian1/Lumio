"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { bloomFor, parseCostume } from "@/lib/domain/bloom";
import { DIZZY_MS, DIZZY_TAPS, countTap } from "@/lib/domain/eggs";
import type { MascotMood } from "@/lib/domain/today";
import { costumeStore } from "@/lib/fun/costume-store";

import { Mascot } from "./Mascot";

/**
 * The learner's own Papatya: bloomed to their level, in the chosen costume.
 * It wiggles when tapped, and 10 quick taps make it dizzy (PLAN 3.13).
 */
export function MyPapatya({
  mood,
  level,
  size,
}: {
  mood: MascotMood;
  level: number;
  size?: number;
}) {
  const saved = useSyncExternalStore(
    costumeStore.subscribe,
    costumeStore.getSnapshot,
    costumeStore.getServerSnapshot,
  );
  const last = useRef<{ count: number; at: number }>(undefined);
  const [taps, setTaps] = useState(0);
  const [dizzy, setDizzy] = useState(false);

  useEffect(() => {
    if (!dizzy) return;
    const done = setTimeout(() => setDizzy(false), DIZZY_MS);
    return () => clearTimeout(done);
  }, [dizzy]);

  const tap = () => {
    const now = Date.now();
    const count = countTap(last.current, now);
    last.current = { count, at: now };
    setTaps((n) => n + 1);
    if (count >= DIZZY_TAPS) {
      last.current = undefined;
      setDizzy(true);
    }
  };

  return (
    <button
      type="button"
      onClick={tap}
      className="no-daisy shrink-0 rounded-full"
    >
      <span
        // A new key restarts the wiggle on every tap.
        key={dizzy ? "dizzy" : taps}
        className={`block ${dizzy ? "mascot-dizzy" : taps ? "mascot-tap" : ""}`}
      >
        <Mascot
          mood={dizzy ? "dizzy" : mood}
          size={size}
          bloom={bloomFor(level)}
          costume={parseCostume(saved, level)}
        />
      </span>
    </button>
  );
}
