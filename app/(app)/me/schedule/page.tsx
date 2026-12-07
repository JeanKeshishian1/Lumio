import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/shell/PageHeader";
import { addDays } from "@/lib/domain/dates";
import { formatMinutes, WEEKDAYS } from "@/lib/domain/schedule";
import { getStudyPlan } from "@/lib/learn/schedule";

import { saveSchedule } from "./actions";

export const metadata: Metadata = { title: "Study plan · Lumio" };

const ERRORS: Record<string, string> = {
  past: "Exam dates need to be after today.",
  invalid: "Check the dates, and give at least one day some study time.",
};

function longDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00Z`));
}

/** Exam deadlines and weekly study time (PLAN 3.10). */
export default async function SchedulePage({
  searchParams,
}: PageProps<"/me/schedule">) {
  const { saved, error } = await searchParams;
  const plan = await getStudyPlan();
  if (!plan) redirect("/me");
  const { settings } = plan;
  const weeklyTotal = settings.weekly.reduce((sum, m) => sum + m, 0);
  const field =
    "border-border bg-surface min-h-11 rounded-2xl border px-3 font-semibold";

  return (
    <>
      <Link
        href="/me"
        className="text-accent-strong -ml-2 inline-flex min-h-11 w-fit items-center rounded-full px-2 font-semibold"
      >
        ← Me
      </Link>
      <PageHeader title="Study plan">
        Lumio spreads what&apos;s left over your study days, keeps the last
        weeks before each exam for review, and sets today&apos;s goal from it.
      </PageHeader>

      <section className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6">
        <h2 className="font-serif text-xl font-semibold">Where you stand</h2>
        <ul className="flex flex-col gap-3 text-sm">
          {plan.subjects.map((subject) => (
            <li key={subject.id} className="flex flex-col gap-0.5">
              <p className="font-semibold">
                {subject.title} exam: {longDate(subject.deadline)}
              </p>
              <p className="text-muted">
                {subject.remainingMinutes > 0
                  ? `About ${formatMinutes(Math.max(Math.round(subject.remainingMinutes / 60), 1) * 60)} of topics left. ` +
                    (subject.reviewing
                      ? "You're in the review weeks."
                      : `New topics until ${longDate(addDays(subject.reviewFrom, -1))}, then review weeks.`)
                  : "Every topic done. Review weeks all the way."}
              </p>
            </li>
          ))}
        </ul>
        <p className="text-sm">
          {plan.overloaded
            ? plan.weeklyMinutesNeeded
              ? `These dates need about ${formatMinutes(plan.weeklyMinutesNeeded)} a week, more than your ${formatMinutes(weeklyTotal)}. You can add time below or pick a later date, or keep the dates if they're fixed.`
              : "There's no new-topic time left before these dates. A later date would give you room, or keep going with review."
            : plan.weeklyMinutesNeeded !== null &&
                plan.weeklyMinutesNeeded < weeklyTotal
              ? `You need about ${formatMinutes(plan.weeklyMinutesNeeded)} of your ${formatMinutes(weeklyTotal)} a week. Room to breathe.`
              : plan.weeklyMinutesNeeded !== null &&
                  plan.weeklyMinutesNeeded > weeklyTotal
                ? `These dates need about ${formatMinutes(plan.weeklyMinutesNeeded)} a week, a little more than your ${formatMinutes(weeklyTotal)}. Today's goals include the extra.`
                : `Your ${formatMinutes(weeklyTotal)} a week fits these dates.`}
        </p>
      </section>

      <form
        action={saveSchedule}
        className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6"
      >
        <h2 className="font-serif text-xl font-semibold">Exam dates</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Chemistry
            <input
              type="date"
              name="examChemistry"
              required
              min={addDays(plan.today, 1)}
              defaultValue={settings.examDates.chem}
              className={field}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Biology
            <input
              type="date"
              name="examBiology"
              required
              min={addDays(plan.today, 1)}
              defaultValue={settings.examDates.bio}
              className={field}
            />
          </label>
        </div>

        <h2 className="font-serif text-xl font-semibold">Hours each day</h2>
        <p className="text-muted -mt-2 text-sm">
          In quarter hours, for example 1.5 for an hour and a half.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {WEEKDAYS.map((name, i) => (
            <label
              key={name}
              className="flex flex-col gap-1 text-sm font-semibold"
            >
              {name}
              <input
                type="number"
                name={`day${i}`}
                inputMode="decimal"
                min={0}
                max={8}
                step={0.25}
                required
                defaultValue={(settings.weekly[i] ?? 0) / 60}
                className={field}
              />
            </label>
          ))}
        </div>
        <button
          type="submit"
          className="bg-accent text-accent-contrast min-h-11 rounded-full px-6 font-bold"
        >
          Save
        </button>
        <p role="status" className="text-sm">
          {saved
            ? "Saved. Today's goal is updated."
            : (ERRORS[String(error)] ?? "")}
        </p>
      </form>
    </>
  );
}
