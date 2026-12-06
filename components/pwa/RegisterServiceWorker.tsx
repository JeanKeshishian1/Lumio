"use client";

import { useEffect } from "react";

// Loaded on every page so the browser's one-time install offer is caught
// early, whichever page the learner opens first.
import "@/lib/pwa/install-store";

/**
 * Registers public/sw.js, which keeps an offline page ready and caches the
 * app's static files. Skipped in development, where it would fight with hot
 * reloading.
 */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch(() => {
        // Not fatal: the app works without it, just not offline.
      });
  }, []);
  return null;
}
