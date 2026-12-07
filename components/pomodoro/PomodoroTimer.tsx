"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { saveFocusSession } from "@/app/(app)/pomodoro-actions";
import {
  FOCUS_XP,
  formatClock,
  pausePomodoro,
  pomodoroStatus,
  resumePomodoro,
  startBreak,
  startPomodoro,
} from "@/lib/domain/pomodoro";
import { parsePomodoro, pomodoroStore } from "@/lib/pomodoro/store";

/** A soft two-note chime, made on the fly (no audio files). */
function chime() {
  try {
    const audio = new AudioContext();
    [660, 880].forEach((frequency, i) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = "sine";
      osc.frequency.value = frequency;
      const at = audio.currentTime + i * 0.35;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.08, at + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
      osc.connect(gain).connect(audio.destination);
      osc.start(at);
      osc.stop(at + 1);
    });
    setTimeout(() => void audio.close(), 2000);
  } catch {
    // No audio on this device: the message on screen is enough.
  }
}

const pill =
  "bg-surface shadow-card text-text flex min-h-11 items-center gap-1 rounded-full p-1";
const iconButton =
  "hover:bg-surface-sunken inline-flex size-11 items-center justify-center rounded-full font-bold";

/**
 * The floating pomodoro mini-timer on topic pages (PLAN 3.9). The timer
 * lives in localStorage, so it keeps running across pages and reloads; a
 * finished focus session is saved once and is worth XP.
 */
export function PomodoroTimer({
  focusMinutes,
  breakMinutes,
  sound,
  topicId,
}: {
  focusMinutes: number;
  breakMinutes: number;
  sound: boolean;
  topicId: string | null;
}) {
  const raw = useSyncExternalStore(
    pomodoroStore.subscribe,
    pomodoroStore.getSnapshot,
    pomodoroStore.getServerSnapshot,
  );
  const state = parsePomodoro(raw);
  const [now, setNow] = useState(() => Date.now());
  const [message, setMessage] = useState("");
  const chimed = useRef<string | null>(null);

  const running = state !== null && state.pausedAt === null;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [running]);

  const status = state ? pomodoroStatus(state, now) : null;
  const finishedKey =
    state && status?.finished ? `${state.phase}:${state.startedAt}` : null;

  // A phase just ended: chime once, and save a finished focus session.
  useEffect(() => {
    if (!state || !finishedKey || chimed.current === finishedKey) return;
    chimed.current = finishedKey;
    if (sound) chime();
    if (state.phase === "focus" && !state.saved) {
      pomodoroStore.save({ ...state, saved: true });
      void saveFocusSession({
        startedAt: state.startedAt,
        minutes: state.focusMinutes,
        topicId: state.topicId,
      }).then((result) =>
        setMessage(
          result.saved
            ? `Focus done! +${FOCUS_XP} XP. Time for a ${state.breakMinutes} minute break.`
            : "Focus done! Time for a break.",
        ),
      );
    }
  }, [finishedKey, state, sound]);

  const act = (next: Parameters<typeof pomodoroStore.save>[0]) => {
    const at = Date.now();
    setNow(at);
    pomodoroStore.save(next);
  };

  if (!state || !status) {
    return (
      <div className="fixed right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-20 md:right-6 md:bottom-6">
        <button
          type="button"
          onClick={() => {
            setMessage("");
            act({
              ...startPomodoro(Date.now(), focusMinutes, breakMinutes, topicId),
              saved: false,
            });
          }}
          className={`${pill} px-4 font-semibold`}
        >
          <span aria-hidden="true">⏱</span> Focus {focusMinutes} min
        </button>
      </div>
    );
  }

  const label = state.phase === "focus" ? "Focus" : "Break";
  return (
    <div className="fixed right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-20 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2 md:right-6 md:bottom-6">
      <p role="status" aria-live="polite" className="sr-only">
        {status.finished
          ? state.phase === "focus"
            ? "Focus session done."
            : "Break over."
          : ""}
      </p>
      {status.finished ? (
        <div className="rounded-card bg-surface shadow-card flex w-72 flex-col gap-3 p-4">
          <p className="font-semibold">
            {state.phase === "focus"
              ? message || "Focus done! Time for a break."
              : "Break over. Ready for another round?"}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                state.phase === "focus"
                  ? act({ ...startBreak(state, Date.now()), saved: true })
                  : act({
                      ...startPomodoro(
                        Date.now(),
                        focusMinutes,
                        breakMinutes,
                        topicId,
                      ),
                      saved: false,
                    })
              }
              className="bg-accent text-accent-contrast min-h-11 flex-1 rounded-full px-4 font-bold"
            >
              {state.phase === "focus" ? "Start break" : "Focus again"}
            </button>
            <button
              type="button"
              onClick={() => act(null)}
              className="bg-surface-sunken min-h-11 rounded-full px-4 font-semibold"
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <div className={pill}>
          <span
            className={`ml-3 text-sm font-semibold ${
              state.phase === "focus" ? "text-accent-strong" : "text-muted"
            }`}
          >
            {label}
          </span>
          <span
            className="min-w-14 text-center font-mono text-lg font-semibold tabular-nums"
            aria-label={`${label}, ${formatClock(status.remainingMs)} left`}
          >
            {formatClock(status.remainingMs)}
          </span>
          <button
            type="button"
            aria-label={status.paused ? "Resume timer" : "Pause timer"}
            onClick={() =>
              act({
                ...(status.paused
                  ? resumePomodoro(state, Date.now())
                  : pausePomodoro(state, Date.now())),
                saved: state.saved,
              })
            }
            className={iconButton}
          >
            <span aria-hidden="true">{status.paused ? "▶" : "❚❚"}</span>
          </button>
          <button
            type="button"
            aria-label="Stop timer"
            onClick={() => act(null)}
            className={iconButton}
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
      )}
    </div>
  );
}
