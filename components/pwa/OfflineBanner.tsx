"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/**
 * A gentle note while the device is offline: pages already open keep
 * working, but answers and ticks need a connection to be saved.
 */
export function OfflineBanner() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  return (
    <div role="status" aria-live="polite">
      {online ? null : (
        <p className="bg-warn-soft fixed inset-x-0 top-0 z-40 px-5 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 text-center text-sm font-semibold">
          You&apos;re offline. You can keep reading; answers and ticks save once
          you&apos;re back online and try again.
        </p>
      )}
    </div>
  );
}
