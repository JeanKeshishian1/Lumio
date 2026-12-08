"use client";

import { useSyncExternalStore } from "react";

import { bloomFor, parseCostume } from "@/lib/domain/bloom";
import type { MascotMood } from "@/lib/domain/today";
import { costumeStore } from "@/lib/fun/costume-store";

import { Mascot } from "./Mascot";

/** The learner's own Papatya: bloomed to their level, in the chosen costume. */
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
  return (
    <Mascot
      mood={mood}
      size={size}
      bloom={bloomFor(level)}
      costume={parseCostume(saved, level)}
    />
  );
}
