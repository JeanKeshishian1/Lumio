import { FREEZES_PER_MONTH } from "@/lib/domain/streak";
import type { StreakView } from "@/lib/supabase/streak";

/**
 * The streak flame with freezes left this month (PLAN 3.6, 3.8). If a
 * freeze was used for yesterday, Lumi says so gently; never a guilt trip.
 */
export function StreakCard({ streak }: { streak: StreakView }) {
  const lit = streak.todayCounted;
  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6">
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className={`flex size-16 shrink-0 items-center justify-center rounded-full ${
            lit
              ? "bg-accent text-accent-contrast"
              : "bg-accent-soft text-accent-strong"
          }`}
        >
          <svg viewBox="0 0 24 24" width="32" height="32">
            <path
              d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 0 2 1 3 2 3.5C11 9 11.5 5.5 12 3Z"
              fill={lit ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={2}
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <div className="flex flex-1 flex-col">
          <p className="font-serif text-4xl font-semibold">
            {streak.shown}
            <span className="text-muted ml-2 font-sans text-base font-semibold">
              day streak
            </span>
          </p>
          <p className="text-muted text-sm">
            {lit
              ? "Today counts. Lovely."
              : "Read a section, take a quiz or review to light today up."}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted">Longest: {streak.longest}</span>
        <span className="flex items-center gap-1.5">
          <span className="sr-only">
            {streak.freezesLeft} of {FREEZES_PER_MONTH} freezes left this month
          </span>
          {Array.from({ length: FREEZES_PER_MONTH }, (_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`size-3 rounded-full ${
                i < streak.freezesLeft ? "bg-accent" : "bg-surface-sunken"
              }`}
            />
          ))}
          <span aria-hidden="true" className="text-muted ml-1">
            freezes left
          </span>
        </span>
      </div>
      {streak.yesterday === "frozen" ? (
        <p className="bg-accent-soft rounded-2xl p-3 text-sm">
          Lumi used a freeze for yesterday, so your streak is safe. Rest days
          happen.
        </p>
      ) : null}
    </section>
  );
}
