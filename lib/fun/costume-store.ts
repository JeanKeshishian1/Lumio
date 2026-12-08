/**
 * The costume Papatya wears, kept on the device (PLAN 3.12). Shaped for
 * React's useSyncExternalStore; the snapshot is the raw saved string.
 */
const KEY = "lumio.costume";
const listeners = new Set<() => void>();

function read(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export const costumeStore = {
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
  getSnapshot: read,
  getServerSnapshot: (): string | null => null,
  set(id: string | null) {
    try {
      if (id) localStorage.setItem(KEY, id);
      else localStorage.removeItem(KEY);
    } catch {
      return;
    }
    for (const listener of listeners) listener();
  },
};
