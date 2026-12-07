/**
 * Pomodoro timer (docs/PLAN.md 3.9). Pure: the timer is a saved state plus
 * the clock, so it survives reloads and leaving the page. Times are epoch
 * milliseconds passed in by the caller.
 */
export type PomodoroPhase = "focus" | "break";

export type PomodoroState = {
  phase: PomodoroPhase;
  /** When this phase started. */
  startedAt: number;
  /** Set while paused. */
  pausedAt: number | null;
  /** Milliseconds spent paused so far in this phase. */
  pausedMs: number;
  focusMinutes: number;
  breakMinutes: number;
  /** The topic page the focus session started on, if any. */
  topicId: string | null;
};

export type PomodoroStatus = {
  phase: PomodoroPhase;
  paused: boolean;
  remainingMs: number;
  /** 0 to 1 of the phase gone by. */
  fraction: number;
  finished: boolean;
};

export const FOCUS_XP = 15;

/** Saving a focus session allows this much clock drift between devices. */
export const SAVE_SLACK_MS = 60_000;

/** A finished focus session older than this isn't saved any more. */
export const SAVE_WINDOW_MS = 12 * 60 * 60_000;

export function startPomodoro(
  now: number,
  focusMinutes: number,
  breakMinutes: number,
  topicId: string | null = null,
): PomodoroState {
  return {
    phase: "focus",
    startedAt: now,
    pausedAt: null,
    pausedMs: 0,
    focusMinutes,
    breakMinutes,
    topicId,
  };
}

export function phaseMs(state: PomodoroState): number {
  return (
    (state.phase === "focus" ? state.focusMinutes : state.breakMinutes) * 60_000
  );
}

export function pomodoroStatus(
  state: PomodoroState,
  now: number,
): PomodoroStatus {
  const total = phaseMs(state);
  const elapsed = Math.max(
    (state.pausedAt ?? now) - state.startedAt - state.pausedMs,
    0,
  );
  const remainingMs = Math.max(total - elapsed, 0);
  return {
    phase: state.phase,
    paused: state.pausedAt !== null,
    remainingMs,
    fraction: total > 0 ? Math.min(elapsed / total, 1) : 1,
    finished: remainingMs === 0,
  };
}

export function pausePomodoro(
  state: PomodoroState,
  now: number,
): PomodoroState {
  return state.pausedAt === null ? { ...state, pausedAt: now } : state;
}

export function resumePomodoro(
  state: PomodoroState,
  now: number,
): PomodoroState {
  if (state.pausedAt === null) return state;
  return {
    ...state,
    pausedAt: null,
    pausedMs: state.pausedMs + (now - state.pausedAt),
  };
}

/** After a finished focus session: the break starts now. */
export function startBreak(state: PomodoroState, now: number): PomodoroState {
  return {
    ...state,
    phase: "break",
    startedAt: now,
    pausedAt: null,
    pausedMs: 0,
  };
}

/** "25:00", "4:05". */
export function formatClock(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Whether a focus session reported as finished can be saved: long enough
 * since it started, not in the future, and not too old.
 */
export function canSaveFocus(
  startedAt: number,
  minutes: number,
  now: number,
): boolean {
  const ran = now - startedAt;
  return (
    Number.isFinite(startedAt) &&
    ran + SAVE_SLACK_MS >= minutes * 60_000 &&
    ran <= SAVE_WINDOW_MS
  );
}

/** Focus lengths the learner can pick, in whole minutes (matches the server). */
export const FOCUS_MIN_MINUTES = 5;
export const FOCUS_MAX_MINUTES = 120;
/** How far the picker's minus and plus buttons move. */
export const FOCUS_STEP_MINUTES = 5;

/**
 * A picked focus length made safe: whole minutes within the allowed range.
 * Anything that isn't a number falls back to `fallback`.
 */
export function clampFocusMinutes(value: number, fallback: number): number {
  const minutes = Number.isFinite(value) ? Math.round(value) : fallback;
  return Math.min(Math.max(minutes, FOCUS_MIN_MINUTES), FOCUS_MAX_MINUTES);
}

/** One step down or up from `value`, landing on a multiple of the step. */
export function stepFocusMinutes(value: number, direction: -1 | 1): number {
  const base =
    direction === 1
      ? Math.floor(value / FOCUS_STEP_MINUTES) + 1
      : Math.ceil(value / FOCUS_STEP_MINUTES) - 1;
  return clampFocusMinutes(base * FOCUS_STEP_MINUTES, value);
}
