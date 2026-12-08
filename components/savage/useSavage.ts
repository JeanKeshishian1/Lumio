"use client";

import { useSyncExternalStore } from "react";

import { savageStore } from "@/lib/savage/store";

/** Whether savage mode is on, on this device (PLAN 3.12). */
export function useSavage(): boolean {
  return useSyncExternalStore(
    savageStore.subscribe,
    savageStore.getSnapshot,
    savageStore.getServerSnapshot,
  );
}
