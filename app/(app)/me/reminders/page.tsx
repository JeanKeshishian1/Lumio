import type { Metadata } from "next";
import { connection } from "next/server";

import { NotificationsCard } from "@/components/pwa/NotificationsCard";
import { PageHeader } from "@/components/shell/PageHeader";
import { clockMinutes } from "@/lib/domain/reminders";
import { getVapidKeys } from "@/lib/push/config";
import { createClient } from "@/lib/supabase/server";

import { saveReminderSettings } from "./actions";
import { BackLink } from "@/components/ui/BackLink";

export const metadata: Metadata = { title: "Reminders · Papatya" };

const HOURS = Array.from({ length: 20 }, (_, i) => i + 5); // 05:00 … 24:00

function label(h: number): string {
  return h === 24 ? "Midnight" : `${String(h).padStart(2, "0")}:00`;
}

/** Reminder window and count (PLAN 3.5). Changes apply from tomorrow. */
export default async function ReminderSettingsPage({
  searchParams,
}: PageProps<"/me/reminders">) {
  await connection();
  const { saved, error } = await searchParams;
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase
        .from("profile")
        .select("reminder_window_start, reminder_window_end, reminders_per_day")
        .maybeSingle()
    : { data: null };
  const start = Math.floor(
    clockMinutes(data?.reminder_window_start ?? "09:00") / 60,
  );
  const endMinutes = clockMinutes(data?.reminder_window_end ?? "21:00");
  const end = endMinutes >= 23 * 60 + 59 ? 24 : Math.floor(endMinutes / 60);
  const count = data?.reminders_per_day ?? 3;
  const vapid = getVapidKeys();

  const select =
    "border-border bg-surface min-h-11 rounded-2xl border px-3 font-semibold";

  return (
    <>
      <BackLink href="/me">Me</BackLink>
      <PageHeader title="Reminders">
        Papatya nudges you at random times inside your window, at least 90
        minutes apart. Changes apply from tomorrow.
      </PageHeader>

      {vapid && data ? (
        <NotificationsCard vapidPublicKey={vapid.publicKey} />
      ) : null}

      <form
        action={saveReminderSettings}
        className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6"
      >
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm font-semibold">
            From
            <select name="start" defaultValue={start} className={select}>
              {HOURS.slice(0, -1).map((h) => (
                <option key={h} value={h}>
                  {label(h)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Until
            <select name="end" defaultValue={end} className={select}>
              {HOURS.slice(1).map((h) => (
                <option key={h} value={h}>
                  {label(h)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Reminders a day
          <select name="count" defaultValue={count} className={select}>
            {[0, 1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n === 0 ? "None" : n}
              </option>
            ))}
          </select>
        </label>
        <p className="text-muted text-sm">
          If nothing&apos;s done by 21:00, one extra gentle nudge helps keep
          your streak.
        </p>
        <button
          type="submit"
          className="bg-accent text-accent-contrast min-h-11 rounded-full px-6 font-bold"
        >
          Save
        </button>
        <p role="status" className="text-sm">
          {saved
            ? "Saved."
            : error
              ? "The window needs to start before it ends."
              : ""}
        </p>
      </form>
    </>
  );
}
