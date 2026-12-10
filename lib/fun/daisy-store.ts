import { daisiesOn } from "@/lib/domain/eggs";

/**
 * Until when every button is a daisy (the cheat code, PLAN 3.13), kept on
 * the device. Shaped for useSyncExternalStore; the snapshot is whether the
 * daisies are on right now.
 */
const KEY = "lumio.daisies";
const listeners = new Set<() => void>();

function until(): number | undefined {
  try {
    const saved = Number(localStorage.getItem(KEY));
    return Number.isFinite(saved) && saved > 0 ? saved : undefined;
  } catch {
    return undefined;
  }
}

export const daisyStore = {
  subscribe(onChange: () => void) {
    listeners.add(onChange);
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY) onChange();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot: (): boolean => daisiesOn(until(), Date.now()),
  getServerSnapshot: (): boolean => false,
  /** When the daisies end, if they're on. */
  until,
  set(untilAt: number | null) {
    try {
      if (untilAt) localStorage.setItem(KEY, String(untilAt));
      else localStorage.removeItem(KEY);
    } catch {
      return;
    }
    for (const listener of listeners) listener();
  },
};
