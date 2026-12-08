"use client";

import { useSyncExternalStore } from "react";

import {
  COSTUMES,
  bloomFor,
  nextBloom,
  parseCostume,
} from "@/lib/domain/bloom";
import { costumeStore } from "@/lib/fun/costume-store";

import { Mascot } from "./Mascot";

/**
 * Papatya's wardrobe on Me (PLAN 3.12): how far she has bloomed, and the
 * silly costumes levels unlock. Tap one to put it on, tap again to take it
 * off. The choice is kept on this device.
 */
export function Wardrobe({ level }: { level: number }) {
  const saved = useSyncExternalStore(
    costumeStore.subscribe,
    costumeStore.getSnapshot,
    costumeStore.getServerSnapshot,
  );
  const wearing = parseCostume(saved, level);
  const bloom = bloomFor(level);
  const next = nextBloom(level);

  return (
    <section
      aria-labelledby="wardrobe-title"
      className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6"
    >
      <div className="flex items-center gap-4">
        <Mascot mood="glowing" bloom={bloom} costume={wearing} size={88} />
        <div className="flex flex-col gap-1">
          <h2 id="wardrobe-title" className="text-lg font-bold">
            Papatya&apos;s wardrobe
          </h2>
          <p className="text-muted text-sm">
            {bloom.name}.{" "}
            {next
              ? `She blooms into ${next.name} at level ${next.fromLevel}.`
              : "Fully bloomed. Show-off."}
          </p>
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {COSTUMES.map((costume) => {
          const unlocked = level >= costume.unlockLevel;
          const on = wearing === costume.id;
          return (
            <li key={costume.id}>
              <button
                type="button"
                disabled={!unlocked}
                aria-pressed={unlocked ? on : undefined}
                onClick={() => costumeStore.set(on ? null : costume.id)}
                className={`flex min-h-11 w-full flex-col items-center gap-1 rounded-2xl border p-3 text-center text-sm ${
                  on
                    ? "border-accent bg-accent-soft"
                    : "border-border bg-surface"
                } disabled:opacity-60`}
              >
                <Mascot
                  mood="glowing"
                  bloom={bloom}
                  costume={unlocked ? costume.id : undefined}
                  size={56}
                />
                <span className="font-semibold">
                  {unlocked ? costume.name : `Level ${costume.unlockLevel}`}
                </span>
                <span className="text-muted text-xs">
                  {unlocked
                    ? on
                      ? "Wearing it. Tap to take off."
                      : costume.blurb
                    : "Locked. Something silly awaits."}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
