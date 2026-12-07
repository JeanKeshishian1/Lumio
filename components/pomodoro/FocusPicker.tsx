"use client";

import { useEffect, useId, useRef, useState } from "react";

import {
  FOCUS_MAX_MINUTES,
  FOCUS_MIN_MINUTES,
  clampFocusMinutes,
  stepFocusMinutes,
} from "@/lib/domain/pomodoro";

const roundButton =
  "bg-surface-sunken hover:bg-accent-soft inline-flex size-11 items-center justify-center rounded-full text-xl font-bold disabled:opacity-40";

/**
 * The idle focus timer: a round watch button. Tapping it opens a small
 * card where the learner picks the session length in minutes, then starts.
 */
export function FocusPicker({
  defaultMinutes,
  onStart,
}: {
  defaultMinutes: number;
  onStart: (minutes: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(String(defaultMinutes));
  const inputId = useId();
  const cardId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLFormElement>(null);

  const minutes = clampFocusMinutes(Number.parseInt(text, 10), defaultMinutes);

  useEffect(() => {
    if (!open) return;
    // Focus the card, not the field: on phones focusing the field would
    // pop up the number keyboard before the learner asks for it.
    card.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="flex flex-col items-end gap-2">
      {open && (
        <form
          ref={card}
          id={cardId}
          tabIndex={-1}
          aria-label="Focus session length"
          onSubmit={(event) => {
            event.preventDefault();
            setOpen(false);
            onStart(minutes);
          }}
          className="rounded-card bg-surface shadow-card border-accent-strong/40 flex w-64 flex-col gap-3 border p-4 focus:outline-none"
        >
          <label htmlFor={inputId} className="font-semibold">
            How many minutes?
          </label>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="5 minutes less"
              disabled={minutes <= FOCUS_MIN_MINUTES}
              onClick={() => setText(String(stepFocusMinutes(minutes, -1)))}
              className={roundButton}
            >
              <span aria-hidden="true">−</span>
            </button>
            <input
              id={inputId}
              type="number"
              inputMode="numeric"
              min={FOCUS_MIN_MINUTES}
              max={FOCUS_MAX_MINUTES}
              step={1}
              value={text}
              onChange={(event) => setText(event.target.value)}
              onBlur={() => setText(String(minutes))}
              className="border-border bg-surface min-h-12 w-20 [appearance:textfield] rounded-xl border p-0 text-center text-2xl font-bold tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button
              type="button"
              aria-label="5 minutes more"
              disabled={minutes >= FOCUS_MAX_MINUTES}
              onClick={() => setText(String(stepFocusMinutes(minutes, 1)))}
              className={roundButton}
            >
              <span aria-hidden="true">+</span>
            </button>
          </div>
          <button
            type="submit"
            className="bg-accent text-accent-contrast min-h-11 rounded-full px-4 font-bold"
          >
            Start {minutes} min
          </button>
        </form>
      )}
      <button
        ref={toggle}
        type="button"
        aria-label={open ? "Close focus timer" : "Focus timer"}
        aria-expanded={open}
        aria-controls={open ? cardId : undefined}
        onClick={() => {
          if (!open) setText(String(defaultMinutes));
          setOpen(!open);
        }}
        className="bg-accent-soft shadow-card text-text border-accent-strong/40 inline-flex size-12 items-center justify-center rounded-full border text-2xl"
      >
        <span aria-hidden="true">{open ? "✕" : "⏱"}</span>
      </button>
    </div>
  );
}
