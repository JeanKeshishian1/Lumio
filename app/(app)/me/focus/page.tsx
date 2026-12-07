import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/shell/PageHeader";
import { FOCUS_XP } from "@/lib/domain/pomodoro";
import { getPomodoroSettings } from "@/lib/learn/pomodoro";

import { saveFocusSettings } from "./actions";

export const metadata: Metadata = { title: "Focus timer · Lumio" };

const FOCUS = [15, 20, 25, 30, 40, 45, 50, 60];
const BREAKS = [3, 5, 10, 15];

/** Pomodoro lengths and sound (PLAN 3.9). */
export default async function FocusSettingsPage({
  searchParams,
}: PageProps<"/me/focus">) {
  const { saved, error } = await searchParams;
  const settings = await getPomodoroSettings();
  if (!settings) redirect("/me");
  const field =
    "border-border bg-surface min-h-11 rounded-2xl border px-3 font-semibold";
  // Keep a saved length in the list even if it isn't a preset.
  const focusOptions = [...new Set([...FOCUS, settings.focusMinutes])].sort(
    (a, b) => a - b,
  );
  const breakOptions = [...new Set([...BREAKS, settings.breakMinutes])].sort(
    (a, b) => a - b,
  );

  return (
    <>
      <Link
        href="/me"
        className="text-accent-strong -ml-2 inline-flex min-h-11 w-fit items-center rounded-full px-2 font-semibold"
      >
        ← Me
      </Link>
      <PageHeader title="Focus timer">
        The timer floats on topic pages. Each finished focus session is worth{" "}
        {FOCUS_XP} XP.
      </PageHeader>
      <form
        action={saveFocusSettings}
        className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6"
      >
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Focus
            <select
              name="focus"
              defaultValue={settings.focusMinutes}
              className={field}
            >
              {focusOptions.map((m) => (
                <option key={m} value={m}>
                  {m} min
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Break
            <select
              name="break"
              defaultValue={settings.breakMinutes}
              className={field}
            >
              {breakOptions.map((m) => (
                <option key={m} value={m}>
                  {m} min
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="flex min-h-11 items-center gap-3 font-semibold">
          <input
            type="checkbox"
            name="sound"
            defaultChecked={settings.sound}
            className="accent-accent size-5"
          />
          Gentle chime when a session ends
        </label>
        <button
          type="submit"
          className="bg-accent text-accent-contrast min-h-11 rounded-full px-6 font-bold"
        >
          Save
        </button>
        <p role="status" className="text-sm">
          {saved ? "Saved." : error ? "Pick a length from the lists." : ""}
        </p>
      </form>
    </>
  );
}
