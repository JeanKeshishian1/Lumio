import { describe, expect, it } from "vitest";
import {
  ACCENT_PRESETS,
  DEFAULT_THEME_PREFS,
  normalizeHue,
  parseThemePrefs,
  serializeThemePrefs,
  THEME_INIT_SCRIPT,
} from "./prefs";

describe("normalizeHue", () => {
  it("wraps and rounds into 0..359", () => {
    expect(normalizeHue(0)).toBe(0);
    expect(normalizeHue(360)).toBe(0);
    expect(normalizeHue(-10)).toBe(350);
    expect(normalizeHue(719.6)).toBe(0);
    expect(normalizeHue(42.4)).toBe(42);
  });
});

describe("parseThemePrefs", () => {
  it("falls back to defaults for missing or broken values", () => {
    expect(parseThemePrefs(null)).toEqual(DEFAULT_THEME_PREFS);
    expect(parseThemePrefs("")).toEqual(DEFAULT_THEME_PREFS);
    expect(parseThemePrefs("{not json")).toEqual(DEFAULT_THEME_PREFS);
    expect(parseThemePrefs("42")).toEqual(DEFAULT_THEME_PREFS);
  });

  it("defaults to Lavender in light mode", () => {
    expect(DEFAULT_THEME_PREFS).toEqual({
      mode: "light",
      accent: "lavender",
      hue: 290,
    });
  });

  it("keeps a valid mode even when the accent is broken", () => {
    expect(parseThemePrefs('{"mode":"dark","accent":"neon"}')).toEqual({
      ...DEFAULT_THEME_PREFS,
      mode: "dark",
    });
  });

  it("ignores an unknown mode", () => {
    expect(parseThemePrefs('{"mode":"sepia","accent":"mint"}').mode).toBe(
      "light",
    );
  });

  it("takes a preset's hue from the preset, not from storage", () => {
    expect(parseThemePrefs('{"mode":"light","accent":"mint","hue":3}')).toEqual(
      {
        mode: "light",
        accent: "mint",
        hue: 165,
      },
    );
  });

  it("keeps a custom hue, normalized", () => {
    expect(parseThemePrefs('{"accent":"custom","hue":400}')).toEqual({
      mode: "light",
      accent: "custom",
      hue: 40,
    });
  });

  it("rejects a custom accent without a usable hue", () => {
    expect(parseThemePrefs('{"accent":"custom","hue":"red"}').accent).toBe(
      "lavender",
    );
  });

  it("round-trips every preset through serialize", () => {
    for (const preset of ACCENT_PRESETS) {
      const prefs = {
        mode: "dark" as const,
        accent: preset.id,
        hue: preset.hue,
      };
      expect(parseThemePrefs(serializeThemePrefs(prefs))).toEqual(prefs);
    }
  });
});

describe("THEME_INIT_SCRIPT", () => {
  function run(saved: string | null) {
    const style = new Map<string, string>();
    const root = {
      // As the server renders it: light by default.
      dataset: { theme: "light" } as Record<string, string>,
      style: { setProperty: (k: string, v: string) => style.set(k, v) },
    };
    const localStorage = { getItem: () => saved };
    new Function("localStorage", "document", THEME_INIT_SCRIPT)(localStorage, {
      documentElement: root,
    });
    return { theme: root.dataset.theme, hue: style.get("--accent-h") };
  }

  it("keeps the light default when nothing is saved", () => {
    expect(run(null)).toEqual({ theme: "light", hue: undefined });
  });

  it("applies a saved mode and hue", () => {
    expect(run('{"mode":"dark","accent":"mint","hue":165}')).toEqual({
      theme: "dark",
      hue: "165",
    });
  });

  it("hands Auto to CSS and skips bad values", () => {
    expect(run('{"mode":"system","hue":999}')).toEqual({
      theme: undefined,
      hue: undefined,
    });
    expect(run("{oops")).toEqual({ theme: "light", hue: undefined });
  });
});
