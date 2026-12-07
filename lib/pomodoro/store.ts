import type { PomodoroState } from "@/lib/domain/pomodoro";

/**
 * The running pomodoro, kept in localStorage so it survives reloads and
 * moving between pages (and follows other tabs). Shaped for React's
 * useSyncExternalStore; the snapshot is the raw saved string.
 */
export const POMODORO_KEY = "lumio.pomodoro";

/** Saved with the timer: whether this focus session was already recorded. */
export type StoredPomodoro = PomodoroState & { saved: boolean };

const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return localStorage.getItem(POMODORO_KEY);
  } catch {
    return null;
  }
}

export function parsePomodoro(raw: string | null): StoredPomodoro | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<StoredPomodoro>;
    const number = (n: unknown) => typeof n === "number" && Number.isFinite(n);
    if (
      (value.phase !== "focus" && value.phase !== "break") ||
      !number(value.startedAt) ||
      !number(value.pausedMs) ||
      !number(value.focusMinutes) ||
      !number(value.breakMinutes) ||
      (value.pausedAt !== null && !number(value.pausedAt))
    ) {
      return null;
    }
    return {
      ...(value as StoredPomodoro),
      topicId: typeof value.topicId === "string" ? value.topicId : null,
      saved: value.saved === true,
    };
  } catch {
    return null;
  }
}

export const pomodoroStore = {
  subscribe(onChange: () => void): () => void {
    listeners.add(onChange);
    const onStorage = (event: StorageEvent) => {
      if (event.key === POMODORO_KEY) onChange();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot: readRaw,
  getServerSnapshot: (): string | null => null,

  save(state: StoredPomodoro | null): void {
    try {
      if (state) localStorage.setItem(POMODORO_KEY, JSON.stringify(state));
      else localStorage.removeItem(POMODORO_KEY);
    } catch {
      // Private mode or storage full: the timer still runs for this page.
    }
    for (const listener of listeners) listener();
  },
};
