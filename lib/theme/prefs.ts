/**
 * The learner's appearance choices: light/dark mode and accent color.
 *
 * Every accent is just an OKLCH hue. The CSS in `app/globals.css` derives all
 * accent tokens from `--accent-h`, so presets and the custom slider work the
 * same way. Choices are kept in localStorage for now; they move to the
 * learner's profile when the database arrives (PLAN.md 5.2).
 */

export const THEME_MODES = ["system", "light", "dark"] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

export const ACCENT_PRESETS = [
  { id: "lavender", label: "Lavender", hue: 290 },
  { id: "mint", label: "Mint", hue: 165 },
  { id: "peach", label: "Peach", hue: 50 },
  { id: "sky", label: "Sky", hue: 235 },
  { id: "rose", label: "Rose", hue: 355 },
  { id: "butter", label: "Butter", hue: 95 },
] as const;

export type AccentPresetId = (typeof ACCENT_PRESETS)[number]["id"];
export type AccentChoice = AccentPresetId | "custom";

export type ThemePrefs = {
  mode: ThemeMode;
  accent: AccentChoice;
  /** OKLCH hue in degrees, 0 to 359. Always set, also for presets. */
  hue: number;
};

/** Light until the learner picks Auto or Dark under Me, Appearance. */
export const DEFAULT_THEME_PREFS: ThemePrefs = {
  mode: "light",
  accent: "lavender",
  hue: 290,
};

export const THEME_STORAGE_KEY = "lumio.theme";

/** Wraps any number into a whole hue from 0 to 359. */
export function normalizeHue(hue: number): number {
  return ((Math.round(hue) % 360) + 360) % 360;
}

function isPresetId(value: unknown): value is AccentPresetId {
  return ACCENT_PRESETS.some((p) => p.id === value);
}

/**
 * Reads saved prefs, falling back to defaults for anything missing or
 * invalid, so a corrupted value can never break the page.
 */
export function parseThemePrefs(raw: string | null): ThemePrefs {
  let data: unknown;
  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = null;
  }
  if (typeof data !== "object" || data === null) return DEFAULT_THEME_PREFS;
  const record = data as Record<string, unknown>;

  const mode = THEME_MODES.includes(record.mode as ThemeMode)
    ? (record.mode as ThemeMode)
    : DEFAULT_THEME_PREFS.mode;

  if (isPresetId(record.accent)) {
    const preset = ACCENT_PRESETS.find((p) => p.id === record.accent)!;
    return { mode, accent: preset.id, hue: preset.hue };
  }
  if (
    record.accent === "custom" &&
    typeof record.hue === "number" &&
    Number.isFinite(record.hue)
  ) {
    return { mode, accent: "custom", hue: normalizeHue(record.hue) };
  }
  return { ...DEFAULT_THEME_PREFS, mode };
}

export function serializeThemePrefs(prefs: ThemePrefs): string {
  return JSON.stringify(prefs);
}

/**
 * Runs in <head> before first paint, so a saved mode or accent never
 * flashes the default. <html> is rendered with data-theme="light" (the
 * default); a saved Auto removes it so CSS follows the device. Kept tiny and defensive: it only trusts values it can
 * check.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)})||"null");if(!p)return;var d=document.documentElement;if(p.mode==="system")delete d.dataset.theme;else if(p.mode==="light"||p.mode==="dark")d.dataset.theme=p.mode;if(typeof p.hue==="number"&&p.hue>=0&&p.hue<360)d.style.setProperty("--accent-h",String(p.hue))}catch(e){}})()`;
