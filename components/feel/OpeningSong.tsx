"use client";

import { useEffect } from "react";

import {
  OPENING_SONG_KEY,
  OPENING_SONG_URL,
  isReopen,
  openingSongDue,
} from "@/lib/feel/opening-song";

const EVENTS = ["pointerdown", "keydown", "touchend"] as const;

/**
 * Plays the opening song each time the app is opened (PLAN 3.12): once per
 * visit, and again when the learner comes back after 30 minutes or more
 * away (an installed app often resumes instead of starting fresh). Browsers
 * only allow sound after the learner touches the page, so when playing
 * straight away is blocked, it plays on the first tap or key press. It lives
 * in the app shell, so moving between screens doesn't replay it.
 */
export function OpeningSong() {
  useEffect(() => {
    const audio = new Audio(OPENING_SONG_URL);
    audio.volume = 0.8;
    let waiting = false;
    let hiddenAt: number | undefined;

    const stopWaiting = () => {
      waiting = false;
      for (const name of EVENTS) document.removeEventListener(name, tryPlay);
    };
    function tryPlay() {
      if (!waiting) return;
      audio.currentTime = 0;
      audio.play().then(
        () => {
          stopWaiting();
          try {
            sessionStorage.setItem(OPENING_SONG_KEY, "played");
          } catch {
            // Private mode may refuse; it then plays again on a full reload.
          }
        },
        () => {
          // Blocked until the learner interacts; the listeners try again.
        },
      );
    }
    const arm = () => {
      if (waiting) return;
      waiting = true;
      for (const name of EVENTS) {
        document.addEventListener(name, tryPlay, { passive: true });
      }
      tryPlay();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
      } else if (isReopen(hiddenAt, Date.now())) {
        hiddenAt = undefined;
        arm();
      }
    };

    if (openingSongDue(sessionStorage)) arm();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopWaiting();
      document.removeEventListener("visibilitychange", onVisibility);
      audio.pause();
    };
  }, []);
  return null;
}
