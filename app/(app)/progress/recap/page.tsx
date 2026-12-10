import type { Metadata } from "next";
import Link from "next/link";

import { Mascot } from "@/components/fun/Mascot";
import { ShareRecapCard } from "@/components/progress/ShareRecapCard";
import { PageHeader } from "@/components/shell/PageHeader";
import { BackLink } from "@/components/ui/BackLink";
import { addDays } from "@/lib/domain/dates";
import { recapHeadline } from "@/lib/domain/recap";
import { shareCard } from "@/lib/domain/sharecard";
import { formatMinutes } from "@/lib/domain/schedule";
import { getRecap } from "@/lib/learn/recap";
import { seededRandom } from "@/lib/quiz/draw";
import { textSeed } from "@/lib/savage/lines";
import { recapRoast } from "@/lib/savage/recap";
import { getSavageMode } from "@/lib/supabase/savage";
import { savageLines } from "@/content/savage-lines";

export const metadata: Metadata = { title: "Weekly recap · Papatya" };

const PACE = {
  ahead: "Ahead of plan",
  "on-track": "On track",
  behind: "Behind plan",
} as const;

function dayLabel(date: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-GB", {
    ...options,
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

/** The weekly recap (PLAN 3.12), Monday to Sunday in the learner's zone. */
export default async function RecapPage({
  searchParams,
}: PageProps<"/progress/recap">) {
  const raw = (await searchParams).week;
  const [recap, savage] = await Promise.all([
    getRecap(Array.isArray(raw) ? raw[0] : raw),
    getSavageMode(),
  ]);
  if (!recap) {
    return (
      <>
        <BackLink href="/progress">Progress</BackLink>
        <PageHeader title="Weekly recap">Sign in to see your week.</PageHeader>
      </>
    );
  }

  const range = `${dayLabel(recap.week.start, { day: "numeric", month: "short" })} – ${dayLabel(recap.week.end, { day: "numeric", month: "short" })}`;
  const diff = recap.studyMinutes - recap.previousMinutes;
  // Savage mode (PLAN 3.12): the same verdict for the same week.
  const roast = savage
    ? recapRoast(savageLines, recap, seededRandom(textSeed(recap.week.start)))
    : undefined;
  const mood =
    savage && recap.activeDays === 0
      ? "wilting"
      : recap.activeDays >= 5
        ? "party"
        : recap.activeDays >= 3
          ? "glowing"
          : "sleepy";

  return (
    <>
      <BackLink href="/progress">Progress</BackLink>
      <header className="flex items-center justify-between gap-4">
        <PageHeader title="Weekly recap">{range}</PageHeader>
        <Mascot mood={mood} size={80} />
      </header>

      <section className="rounded-card bg-accent-soft flex flex-col gap-1 p-6">
        <p className="font-serif text-2xl font-semibold">
          {recapHeadline(recap)}
        </p>
        {roast ? (
          <p className="text-danger font-semibold">
            <span aria-hidden="true">🌶️ </span>
            {roast}
          </p>
        ) : null}
        {recap.previousMinutes || recap.studyMinutes ? (
          <p className="text-muted text-sm">
            {diff > 0
              ? `${formatMinutes(diff)} more than the week before.`
              : diff < 0
                ? `${formatMinutes(-diff)} less than the week before.`
                : "The same as the week before."}
          </p>
        ) : null}
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label="Study time"
          value={formatMinutes(recap.studyMinutes)}
          note={`Plan: ${formatMinutes(recap.plannedMinutes)}`}
        />
        <Stat
          label="Topics finished"
          value={String(recap.topicsCompleted.length)}
        />
        <Stat
          label="Quizzes"
          value={String(recap.quizzes)}
          note={
            recap.averageScore !== null
              ? `Average ${Math.round(recap.averageScore * 100)}%`
              : undefined
          }
        />
        <Stat
          label="Focus"
          value={formatMinutes(recap.focusMinutes)}
          note={`${recap.focusSessions} session${recap.focusSessions === 1 ? "" : "s"}`}
        />
      </div>

      <section
        aria-labelledby="streak-title"
        className="rounded-card bg-surface shadow-card flex flex-col gap-3 p-6"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="streak-title" className="font-bold">
            Streak
          </h2>
          <span className="text-muted text-sm">
            {recap.streak} day{recap.streak === 1 ? "" : "s"} now
          </span>
        </div>
        <ol className="grid grid-cols-7 gap-1 text-center text-xs">
          {recap.days.map((day) => (
            <li key={day.date} className="flex flex-col items-center gap-1">
              <span
                aria-hidden="true"
                className={`flex size-9 items-center justify-center rounded-full ${
                  day.counted
                    ? "bg-accent text-accent-contrast font-bold"
                    : "bg-surface-sunken text-muted"
                }`}
              >
                {day.counted ? "✓" : ""}
              </span>
              <span className="text-muted">
                {dayLabel(day.date, { weekday: "narrow" })}
              </span>
              <span className="sr-only">
                {dayLabel(day.date, { weekday: "long" })}:{" "}
                {day.counted ? "studied" : "no study"}
              </span>
            </li>
          ))}
        </ol>
        <p className="text-sm">
          {recap.activeDays} of 7 days counted this week.
        </p>
      </section>

      {recap.topics.length ? (
        <section
          aria-labelledby="topics-title"
          className="rounded-card bg-surface shadow-card flex flex-col gap-2 p-6"
        >
          <h2 id="topics-title" className="font-bold">
            Finished this week
          </h2>
          <ul className="flex flex-col">
            {recap.topics.map((topic) => (
              <li key={topic.id}>
                <Link
                  href={`/learn/${topic.subjectId}/${topic.id}`}
                  className="text-accent-strong flex min-h-11 items-center gap-2 font-semibold"
                >
                  <span aria-hidden="true">✓</span>
                  {topic.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section
        aria-labelledby="pace-title"
        className="rounded-card bg-surface shadow-card flex flex-col gap-3 p-6"
      >
        <h2 id="pace-title" className="font-bold">
          Pace and deadlines
        </h2>
        <ul className="flex flex-col gap-3">
          {recap.subjects.map((subject) => {
            const done =
              subject.totalMinutes > 0
                ? Math.round(
                    (1 - subject.remainingMinutes / subject.totalMinutes) * 100,
                  )
                : 100;
            return (
              <li key={subject.id} className="flex flex-col gap-1">
                <p className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-semibold">{subject.title}</span>
                  <span className="text-muted text-sm">
                    {done}% done · exam in {subject.daysLeft} days
                  </span>
                </p>
                <p className="text-sm">
                  {subject.remainingMinutes <= 0
                    ? "Every topic done."
                    : subject.reviewing
                      ? "Review weeks."
                      : PACE[subject.pace]}
                  {recap.bySubject[subject.id]
                    ? ` · ${formatMinutes(recap.bySubject[subject.id])} this week`
                    : ""}
                </p>
                {subject.catchUp ? (
                  <p className="bg-warn-soft text-warn rounded-2xl px-3 py-2 text-sm font-semibold">
                    {formatMinutes(subject.catchUp.behindMinutes)} behind: about{" "}
                    {formatMinutes(subject.catchUp.extraPerStudyDay)} extra each
                    study day for two weeks catches up.
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>

      <ShareRecapCard
        card={shareCard({
          week: recap.week,
          studyMinutes: recap.studyMinutes,
          topicsCompleted: recap.topicsCompleted.length,
          activeDays: recap.activeDays,
          quizzes: recap.quizzes,
          averageScore: recap.averageScore,
          bestStreak: recap.bestStreak,
          days: recap.days,
        })}
      />

      <nav
        aria-label="Other weeks"
        className="flex items-center justify-between gap-2"
      >
        <Link
          href={`/progress/recap?week=${addDays(recap.week.start, -7)}`}
          className="text-accent-strong flex min-h-11 items-center rounded-full px-3 font-semibold"
        >
          ← Week before
        </Link>
        {recap.isThisWeek ? null : (
          <Link
            href={`/progress/recap?week=${addDays(recap.week.start, 7)}`}
            className="text-accent-strong flex min-h-11 items-center rounded-full px-3 font-semibold"
          >
            Week after →
          </Link>
        )}
      </nav>
    </>
  );
}

function Stat({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="rounded-card bg-surface shadow-card flex flex-col gap-1 p-4">
      <span className="text-muted text-xs font-semibold">{label}</span>
      <span className="font-serif text-2xl font-semibold">{value}</span>
      {note ? <span className="text-muted text-xs">{note}</span> : null}
    </div>
  );
}
