"use client";

import { useSyncExternalStore } from "react";

import { canSpeak, speaker } from "@/lib/audio/speaker";

/** The reading voice's state, and whether this browser has a voice at all. */
export function useSpeaker() {
  const state = useSyncExternalStore(
    speaker.subscribe,
    speaker.getSnapshot,
    speaker.getServerSnapshot,
  );
  const supported = useSyncExternalStore(noop, canSpeak, () => false);
  return { ...state, supported };
}

function noop() {
  return () => {};
}
