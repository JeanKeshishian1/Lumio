"use client";

import { useSyncExternalStore } from "react";

import { installStore } from "@/lib/pwa/install-store";

/**
 * Invites the learner to add Papatya to the home screen, with the one step
 * that works on this device. Hidden once installed or when there's no way.
 */
export function InstallCard() {
  const option = useSyncExternalStore(
    installStore.subscribe,
    installStore.getSnapshot,
    installStore.getServerSnapshot,
  );
  if (option === "installed" || option === "unavailable") return null;

  return (
    <section
      aria-labelledby="install-title"
      className="rounded-card bg-surface shadow-card flex flex-col gap-3 p-6"
    >
      <h2 id="install-title" className="text-lg font-bold">
        Put Papatya on your home screen
      </h2>
      {option === "prompt" ? (
        <>
          <p className="text-muted">
            It opens like an app, full screen, one tap away.
          </p>
          <button
            type="button"
            onClick={() => void installStore.prompt()}
            className="bg-accent text-accent-contrast min-h-11 rounded-full px-6 font-bold transition-transform active:scale-95"
          >
            Install Papatya
          </button>
        </>
      ) : (
        <ol className="text-muted flex list-decimal flex-col gap-1 pl-5">
          <li>
            Tap the <strong className="text-text">Share</strong> button in
            Safari&apos;s toolbar.
          </li>
          <li>
            Choose <strong className="text-text">Add to Home Screen</strong>,
            then <strong className="text-text">Add</strong>.
          </li>
          <li>Open Papatya from your home screen and sign in once more.</li>
        </ol>
      )}
    </section>
  );
}
