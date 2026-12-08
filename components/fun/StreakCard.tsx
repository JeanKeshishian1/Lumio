import { FREEZES_PER_MONTH } from "@/lib/domain/streak";
import type { StreakView } from "@/lib/supabase/streak";

const FLAME =
  "M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 0 2 1 3 2 3.5C11 9 11.5 5.5 12 3Z";
const FLAME_CORE =
  "M12.2 11.5c.6 1.6 2.6 2.8 2.6 5a2.8 2.8 0 0 1-5.6 0c0-1.3.8-2.1 1.4-2.7 0 .9.5 1.5 1 1.8.1-1.4.3-2.8.6-4.1Z";

/** A lit flame flickers in warm colors; an unlit one is a resting outline. */
function Flame({ lit }: { lit: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="44" height="44">
      {lit ? (
        <>
          <path className="flame-outer fill-flame" d={FLAME} />
          <path className="flame-core fill-flame-core" d={FLAME_CORE} />
        </>
      ) : (
        <path
          className="flame-ember stroke-muted"
          d={FLAME}
          fill="none"
          strokeWidth={1.75}
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

/** A line-art snowflake: one arm with a chevron at each end, turned 3 ways. */
function Snowflake() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {[0, 60, 120].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 12 12)`}>
          <path d="M12 2.5v19" />
          <path d="M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5" />
        </g>
      ))}
    </svg>
  );
}

/**
 * The streak flame with freezes left this month (PLAN 3.6, 3.8). If a
 * freeze was used for yesterday, Papatya says so gently; never a guilt trip.
 */
export function StreakCard({ streak }: { streak: StreakView }) {
  const lit = streak.todayCounted;
  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6">
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className={`flex size-16 shrink-0 items-center justify-center rounded-full ${
            lit ? "bg-flame-glow flame-glow" : "bg-surface-sunken"
          }`}
        >
          <Flame lit={lit} />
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
          {Array.from({ length: FREEZES_PER_MONTH }, (_, i) => {
            const left = i < streak.freezesLeft;
            return (
              <span
                key={i}
                aria-hidden="true"
                className={`flex size-8 items-center justify-center rounded-full ${
                  left
                    ? "bg-ice-soft text-ice"
                    : "bg-surface-sunken text-muted opacity-50"
                }`}
              >
                <Snowflake />
              </span>
            );
          })}
          <span aria-hidden="true" className="text-muted ml-1">
            freezes left
          </span>
        </span>
      </div>
      {streak.yesterday === "frozen" ? (
        <p className="bg-accent-soft rounded-2xl p-3 text-sm">
          Papatya used a freeze for yesterday, so your streak is safe. Rest days
          happen.
        </p>
      ) : null}
    </section>
  );
}
