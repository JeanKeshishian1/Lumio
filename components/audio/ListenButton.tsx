"use client";

import { useEffect, useId } from "react";

import { nextRate } from "@/lib/audio/speech";
import {
  pause,
  play,
  resume,
  setRate,
  speaker,
  stop,
} from "@/lib/audio/speaker";

import { useSpeaker } from "./useSpeaker";

/**
 * Reads a piece of a lesson aloud with the browser's own voice. While it
 * reads, the button turns into Pause/Resume with Stop and a speed chip.
 * Shows nothing in browsers without speech.
 */
export function ListenButton({
  text,
  label = "Listen",
  what,
}: {
  /** Speakable text (see lib/audio/speech.ts). */
  text: string;
  label?: string;
  /** What is read, for screen readers, e.g. "this part". */
  what: string;
}) {
  const id = useId();
  const { owner, status, rate, supported } = useSpeaker();
  const mine = owner === id;

  // Leaving the page stops this reading.
  useEffect(
    () => () => {
      if (speaker.getSnapshot().owner === id) stop();
    },
    [id],
  );

  if (!supported) return null;

  if (!mine) {
    return (
      <button
        type="button"
        onClick={() => play(id, text)}
        aria-label={`${label}: read ${what} aloud`}
        className="border-border text-accent-strong flex min-h-11 w-fit items-center gap-2 rounded-full border px-4 text-sm font-semibold"
      >
        <SpeakerIcon />
        {label}
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label={`Reading ${what} aloud`}
      className="flex flex-wrap items-center gap-2"
    >
      <button
        type="button"
        onClick={() => (status === "playing" ? pause() : resume())}
        className="bg-accent text-accent-contrast flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold"
      >
        {status === "playing" ? <PauseIcon /> : <PlayIcon />}
        {status === "playing" ? "Pause" : "Resume"}
      </button>
      <button
        type="button"
        onClick={stop}
        className="border-border flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold"
      >
        Stop
      </button>
      <button
        type="button"
        onClick={() => setRate(nextRate(rate))}
        aria-label={`Reading speed ${rate} times. Change speed`}
        className="bg-accent-soft text-accent-strong flex min-h-11 min-w-14 items-center justify-center rounded-full px-3 text-sm font-bold"
      >
        {rate}×
      </button>
      {status === "playing" ? (
        <span aria-hidden="true" className="flex h-4 items-end gap-0.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="bg-accent-strong w-1 animate-pulse rounded-full motion-reduce:animate-none"
              style={{
                height: `${8 + i * 4}px`,
                animationDelay: `${i * 150}ms`,
              }}
            />
          ))}
        </span>
      ) : null}
    </div>
  );
}

function SpeakerIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="currentColor"
    >
      <rect x="6" y="5" width="4" height="14" rx="1.5" />
      <rect x="14" y="5" width="4" height="14" rx="1.5" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="currentColor"
    >
      <path d="M7 5.5v13a1 1 0 0 0 1.5.9l10.5-6.5a1 1 0 0 0 0-1.8L8.5 4.6A1 1 0 0 0 7 5.5z" />
    </svg>
  );
}
