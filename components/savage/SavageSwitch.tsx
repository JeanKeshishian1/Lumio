"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";

import { setSavageMode } from "@/app/(app)/me/savage-actions";
import { savageStore } from "@/lib/savage/store";

/**
 * The Savage mode switch on Me (PLAN 3.12). `saved` is the profile's value;
 * it is copied to this device so the quiz knows without asking the server.
 */
export function SavageSwitch({ saved }: { saved: boolean }) {
  const local = useSyncExternalStore(
    savageStore.subscribe,
    savageStore.getSnapshot,
    savageStore.getServerSnapshot,
  );
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    savageStore.set(saved);
  }, [saved]);

  const on = pending ? !local : local;

  function toggle() {
    const next = !local;
    setFailed(false);
    startTransition(async () => {
      try {
        await setSavageMode(next);
        savageStore.set(next);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col gap-2 p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span id="savage-label" className="font-bold">
            Savage mode 🌶️
          </span>
          <span className="text-muted text-sm">
            Papatya roasts your study habits: wrong answers, lazy days,
            reminders and the Sunday recap. Swearing included.
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby="savage-label"
          disabled={pending}
          onClick={toggle}
          className="flex min-h-11 shrink-0 items-center"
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
      {failed ? (
        <p role="status" className="text-danger text-sm">
          Couldn&apos;t save that. Check your connection and try again.
        </p>
      ) : null}
    </section>
  );
}
