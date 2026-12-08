import Link from "next/link";

import type { CatchUp } from "@/lib/domain/pace";
import { formatMinutes } from "@/lib/domain/schedule";

/** "Sat 23 May" for a local date. */
function shortDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

/**
 * Pace warning with a catch-up plan (PLAN 3.12), shown on Today for a
 * subject that has fallen behind its study plan.
 */
export function PaceWarningCard({
  title,
  deadline,
  catchUp,
}: {
  title: string;
  deadline: string;
  catchUp: CatchUp;
}) {
  return (
    <section
      aria-labelledby={`pace-${title}`}
      className="rounded-card bg-warn-soft flex flex-col gap-3 p-6"
    >
      <div className="flex flex-col gap-1">
        <p className="text-warn text-sm font-semibold">Pace check</p>
        <h2 id={`pace-${title}`} className="text-lg font-bold">
          {title} is {formatMinutes(catchUp.behindMinutes)} behind plan
        </h2>
        <p className="text-sm">
          {catchUp.projectedFinish
            ? `At your pace of the last two weeks, you'd finish around ${shortDate(catchUp.projectedFinish)}${
                catchUp.finishesLate
                  ? `, too close to the exam on ${shortDate(deadline)}.`
                  : ", still in time. Catching up keeps it that way."
              }`
            : "Not much happened in the last two weeks, so the exam is getting closer than the finish line."}
        </p>
      </div>
      <div className="bg-surface flex flex-col gap-1 rounded-2xl p-4">
        <p className="font-bold">Catch-up plan</p>
        <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
          <li>
            Add about <strong>{formatMinutes(catchUp.extraPerStudyDay)}</strong>{" "}
            on each of your next {catchUp.studyDays} study days (until{" "}
            {shortDate(catchUp.caughtUpBy)}).
          </li>
          <li>Start with the topics in today&apos;s goal, in order.</li>
          <li>
            Short on time? Do the weak-spot round and flashcards: they keep what
            you&apos;ve learned from slipping.
          </li>
        </ol>
      </div>
      <Link
        href="/me/schedule"
        className="text-accent-strong flex min-h-11 w-fit items-center font-semibold underline-offset-4 hover:underline"
      >
        Or change your hours or exam date →
      </Link>
    </section>
  );
}
