import {
  THEME_STORAGE_KEY,
  parseThemePrefs,
  serializeThemePrefs,
  type ThemePrefs,
} from "./prefs";

/**
 * Browser-side store for theme prefs, shaped for React's useSyncExternalStore.
 * The snapshot is the raw saved string, which is stable between reads.
 */

const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Puts the prefs on <html>: data-theme for the mode, --accent-h for the hue. */
export function applyThemePrefs(prefs: ThemePrefs, root: HTMLElement): void {
  if (prefs.mode === "system") delete root.dataset.theme;
  else root.dataset.theme = prefs.mode;
  root.style.setProperty("--accent-h", String(prefs.hue));
}

export const themeStore = {
  subscribe(onChange: () => void): () => void {
    listeners.add(onChange);
    // Another tab changed the theme: follow it here too.
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      applyThemePrefs(
        parseThemePrefs(event.newValue),
        document.documentElement,
      );
      onChange();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener("storage", onStorage);
    };
  },

  getSnapshot: readRaw,

  /** On the server nothing is saved, so the picker renders the defaults. */
  getServerSnapshot: (): string | null => null,

  save(prefs: ThemePrefs): void {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, serializeThemePrefs(prefs));
    } catch {
      // Private mode or storage full: still apply for this visit.
    }
    applyThemePrefs(prefs, document.documentElement);
    listeners.forEach((listener) => listener());
  },
};
