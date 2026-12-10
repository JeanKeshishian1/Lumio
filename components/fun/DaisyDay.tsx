"use client";

import { useEffect, useSyncExternalStore } from "react";

import { daisyStore } from "@/lib/fun/daisy-store";

/**
 * While the cheat code is on (PLAN 3.13), marks the page so every button
 * wears a daisy (app/globals.css), and takes them off when the day is up.
 */
export function DaisyDay() {
  const on = useSyncExternalStore(
    daisyStore.subscribe,
    daisyStore.getSnapshot,
    daisyStore.getServerSnapshot,
  );

  useEffect(() => {
    document.documentElement.classList.toggle("daisy-day", on);
    const until = daisyStore.until();
    if (!on || !until) return;
    // Timers can't wait longer than about 24.8 days; a day is fine.
    const end = setTimeout(() => daisyStore.set(null), until - Date.now());
    return () => clearTimeout(end);
  }, [on]);

  return null;
}
