"use client";

import { useEffect } from "react";

import { Mascot } from "@/components/fun/Mascot";

/**
 * When a signed-in screen fails to load (PLAN 6, polish): a calm message
 * and a way to try again, inside the app shell so the tabs still work.
 */
export default function AppError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const offline = typeof navigator !== "undefined" && !navigator.onLine;
  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col items-center gap-4 p-8 text-center">
      <Mascot mood="sleepy" />
      <h1 className="font-serif text-3xl font-semibold">
        {offline ? "You're offline" : "That didn't load"}
      </h1>
      <p className="text-muted">
        {offline
          ? "Check your connection, then try again. Your progress so far is safe."
          : "Something went wrong on our side. Your progress is safe; try again in a moment."}
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="bg-accent text-accent-contrast inline-flex min-h-11 items-center justify-center rounded-full px-6 font-bold"
      >
        Try again
      </button>
    </section>
  );
}
