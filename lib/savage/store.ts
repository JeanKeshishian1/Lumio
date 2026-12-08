/**
 * Savage mode on this device, for client components such as the quiz
 * (PLAN 3.12). The profile holds the real setting; the Me screen copies it
 * here, so screens that can't wait for the server still know.
 */

/** localStorage key (keeps the app's old prefix, like the other keys). */
export const SAVAGE_STORAGE_KEY = "lumio.savage";

/** On unless turned off. */
export function parseSavageOn(raw: string | null): boolean {
  return raw !== "off";
}

const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return parseSavageOn(localStorage.getItem(SAVAGE_STORAGE_KEY));
  } catch {
    return true;
  }
}

/** Store shaped for useSyncExternalStore. */
export const savageStore = {
  subscribe(onChange: () => void) {
    listeners.add(onChange);
    return () => listeners.delete(onChange);
  },
  getSnapshot: read,
  getServerSnapshot: () => true,
  set(on: boolean) {
    try {
      if (read() === on) return;
      localStorage.setItem(SAVAGE_STORAGE_KEY, on ? "on" : "off");
    } catch {
      return;
    }
    for (const listener of listeners) listener();
  },
};
