/**
 * Phone vibration for answers and celebrations (docs/PLAN.md 3.12). Uses the
 * browser's Vibration API, which Android supports; iPhones ignore it, so it is
 * a small extra, never the only feedback. The learner can turn it off on the
 * Appearance screen; the choice is kept on the device.
 */

export type Haptic = "tap" | "correct" | "wrong" | "celebrate";

/** Vibration patterns in milliseconds (on, off, on, ...). Short and soft. */
export const HAPTIC_PATTERNS: Record<Haptic, number[]> = {
  tap: [10],
  correct: [18],
  wrong: [30, 60, 30],
  celebrate: [20, 50, 20, 50, 40],
};

/** localStorage key (keeps the app's old prefix, like the other keys). */
export const HAPTICS_STORAGE_KEY = "lumio.haptics";

/** Vibration is on unless the learner turned it off. */
export function parseHapticsOn(raw: string | null): boolean {
  return raw !== "off";
}

const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return parseHapticsOn(localStorage.getItem(HAPTICS_STORAGE_KEY));
  } catch {
    return true;
  }
}

/** Whether this device can vibrate at all. */
export function canVibrate(): boolean {
  return typeof navigator !== "undefined" && "vibrate" in navigator;
}

/** Buzzes once in the given pattern, if allowed and supported. */
export function buzz(kind: Haptic): void {
  if (!canVibrate() || !read()) return;
  try {
    navigator.vibrate(HAPTIC_PATTERNS[kind]);
  } catch {
    // Some browsers throw before the first tap; vibration is only a bonus.
  }
}

/** Store for the on/off switch, shaped for useSyncExternalStore. */
export const hapticsStore = {
  subscribe(onChange: () => void) {
    listeners.add(onChange);
    return () => listeners.delete(onChange);
  },
  getSnapshot: read,
  getServerSnapshot: () => true,
  set(on: boolean) {
    try {
      localStorage.setItem(HAPTICS_STORAGE_KEY, on ? "on" : "off");
    } catch {
      return;
    }
    for (const listener of listeners) listener();
    if (on) buzz("tap");
  },
};

/** Words for a correct answer, picked by position so they vary but stay stable. */
export const PRAISE = [
  "Correct!",
  "Spot on!",
  "Yes, that's it!",
  "Nailed it!",
  "Exactly right!",
] as const;

export function praiseFor(index: number): string {
  return PRAISE[((index % PRAISE.length) + PRAISE.length) % PRAISE.length];
}

/** How many answers in a row, counting back from the last, were correct. */
export function correctRun(answers: { correct: boolean }[]): number {
  let run = 0;
  for (let i = answers.length - 1; i >= 0 && answers[i].correct; i -= 1) {
    run += 1;
  }
  return run;
}
