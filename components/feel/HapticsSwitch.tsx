"use client";

import { useSyncExternalStore } from "react";

import { canVibrate, hapticsStore } from "@/lib/feel/haptics";

/** The Vibration switch on the Appearance screen. */
export function HapticsSwitch() {
  const on = useSyncExternalStore(
    hapticsStore.subscribe,
    hapticsStore.getSnapshot,
    hapticsStore.getServerSnapshot,
  );
  const supported = useSyncExternalStore(
    () => () => {},
    canVibrate,
    () => true,
  );
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-col">
        <span id="haptics-label" className="font-bold">
          Vibration
        </span>
        <span className="text-muted text-sm">
          {supported
            ? "A small buzz for right and wrong answers and celebrations."
            : "This device doesn't vibrate for web apps."}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby="haptics-label"
        disabled={!supported}
        onClick={() => hapticsStore.set(!on)}
        className="flex min-h-11 shrink-0 items-center disabled:opacity-50"
      >
        <span
          aria-hidden="true"
          className={`relative h-8 w-14 rounded-full transition-colors ${
            on ? "bg-accent" : "bg-surface-sunken border-border border"
          }`}
        >
          <span
            className={`bg-surface shadow-card absolute top-1 left-1 size-6 rounded-full transition-transform ${
              on ? "translate-x-6" : ""
            }`}
          />
        </span>
      </button>
    </div>
  );
}
