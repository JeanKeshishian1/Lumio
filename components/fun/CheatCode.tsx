"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { daisyUntil } from "@/lib/domain/eggs";
import { daisyStore } from "@/lib/fun/daisy-store";

import { BurstOfConfetti } from "./BurstOfConfetti";
import { Mascot } from "./Mascot";

/**
 * Shown when the search is the cheat code (PLAN 3.13): turns the daisies
 * on for a day, and lets the learner turn them off again.
 */
export function CheatCode() {
  const on = useSyncExternalStore(
    daisyStore.subscribe,
    daisyStore.getSnapshot,
    daisyStore.getServerSnapshot,
  );
  const [justNow, setJustNow] = useState(false);

  useEffect(() => {
    if (daisyStore.getSnapshot()) return;
    daisyStore.set(daisyUntil(Date.now()));
    // Celebrating the code once, when the page opens with it.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setJustNow(true);
  }, []);

  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col items-center gap-4 p-6 text-center">
      {justNow ? <BurstOfConfetti /> : null}
      <Mascot mood={on ? "party" : "sleepy"} size={88} />
      <h2 className="text-xl font-bold" role="status">
        {on ? "Cheat code accepted." : "The daisies are gone."}
      </h2>
      <p className="text-muted">
        {on
          ? "Every button is a daisy now, for a whole day. You're welcome."
          : "Every button is back to normal. Boring, but fine."}
      </p>
      <button
        type="button"
        onClick={() => daisyStore.set(on ? null : daisyUntil(Date.now()))}
        className="border-border text-accent-strong min-h-11 rounded-full border px-6 font-semibold"
      >
        {on ? "Make them stop" : "Daisies again"}
      </button>
    </section>
  );
}
