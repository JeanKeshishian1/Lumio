"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import {
  ACCENT_PRESETS,
  THEME_MODES,
  parseThemePrefs,
  type ThemeMode,
  type ThemePrefs,
} from "@/lib/theme/prefs";
import { themeStore } from "@/lib/theme/store";

const MODE_LABELS: Record<ThemeMode, string> = {
  system: "Auto",
  light: "Light",
  dark: "Dark",
};

/** Lets a swatch show any hue: the accent tokens recompute inside it. */
function hueStyle(hue: number): CSSProperties {
  return { "--accent-h": hue } as CSSProperties;
}

export function ThemePicker() {
  const raw = useSyncExternalStore(
    themeStore.subscribe,
    themeStore.getSnapshot,
    themeStore.getServerSnapshot,
  );
  const prefs = parseThemePrefs(raw);
  const update = (next: Partial<ThemePrefs>) =>
    themeStore.save({ ...prefs, ...next });

  return (
    <div className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-bold">Mode</legend>
        <div className="bg-surface-sunken grid grid-cols-3 gap-1 rounded-full p-1">
          {THEME_MODES.map((mode) => (
            <label
              key={mode}
              className="text-muted has-checked:bg-surface has-checked:text-text has-checked:shadow-card has-focus-visible:outline-accent-strong flex min-h-11 cursor-pointer items-center justify-center rounded-full px-2 text-center text-sm font-semibold transition-colors has-focus-visible:outline-2"
            >
              <input
                type="radio"
                name="theme-mode"
                value={mode}
                checked={prefs.mode === mode}
                onChange={() => update({ mode })}
                className="sr-only"
              />
              {MODE_LABELS[mode]}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-bold">Accent color</legend>
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
          {ACCENT_PRESETS.map((preset) => (
            <Swatch
              key={preset.id}
              label={preset.label}
              hue={preset.hue}
              checked={prefs.accent === preset.id}
              onSelect={() => update({ accent: preset.id, hue: preset.hue })}
            />
          ))}
          <Swatch
            label="Custom"
            hue={prefs.hue}
            checked={prefs.accent === "custom"}
            onSelect={() => update({ accent: "custom" })}
            custom
          />
        </div>

        {prefs.accent === "custom" && (
          <label className="mt-2 flex flex-col gap-2 text-sm font-semibold">
            Custom hue
            <input
              type="range"
              min={0}
              max={359}
              step={1}
              value={prefs.hue}
              onChange={(event) =>
                update({ accent: "custom", hue: Number(event.target.value) })
              }
              className="hue-track border-surface [&::-moz-range-thumb]:border-surface [&::-moz-range-thumb]:bg-accent-strong [&::-webkit-slider-thumb]:border-surface [&::-webkit-slider-thumb]:bg-accent-strong h-11 w-full cursor-pointer appearance-none rounded-full border-4 [&::-moz-range-thumb]:size-8 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-webkit-slider-thumb]:size-8 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4"
            />
          </label>
        )}
      </fieldset>
    </div>
  );
}

function Swatch({
  label,
  hue,
  checked,
  onSelect,
  custom = false,
}: {
  label: string;
  hue: number;
  checked: boolean;
  onSelect: () => void;
  custom?: boolean;
}) {
  return (
    <label
      data-accent-scope
      style={hueStyle(hue)}
      className="group text-muted has-checked:text-text flex cursor-pointer flex-col items-center gap-1.5 text-xs font-semibold"
    >
      <input
        type="radio"
        name="theme-accent"
        checked={checked}
        onChange={onSelect}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={`border-border peer-checked:border-accent-strong peer-checked:ring-accent-soft peer-focus-visible:outline-accent-strong flex size-12 items-center justify-center rounded-full border-2 transition-transform peer-checked:scale-105 peer-checked:ring-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${custom ? "hue-track" : "bg-accent"}`}
      >
        {checked && (
          <svg
            viewBox="0 0 24 24"
            className="text-accent-contrast size-5"
            fill="none"
          >
            <path
              d="M5 12.5l4.5 4.5L19 7.5"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      {label}
    </label>
  );
}
