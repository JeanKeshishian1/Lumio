import { COMEBACK_DAYS, type StreakFuneral } from "@/lib/domain/streak";

import { Mascot } from "./Mascot";

/** A line-art tombstone with a daisy laid at its foot. */
function Tombstone({ days }: { days: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      width="104"
      height="104"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-accent-strong shrink-0"
    >
      {/* Grass, then the stone. */}
      <path d="M10 106h100" />
      <path d="M18 106l3-7 3 7M92 106l3-8 3 8M80 106l2-5 2 5" strokeWidth={2} />
      <path
        d="M30 106V46a30 30 0 0 1 60 0v60z"
        className="fill-surface-sunken"
      />
      <text
        x="60"
        y="52"
        textAnchor="middle"
        className="fill-current font-serif"
        stroke="none"
        fontSize="17"
        fontWeight="700"
      >
        RIP
      </text>
      <text
        x="60"
        y="74"
        textAnchor="middle"
        className="fill-current"
        stroke="none"
        fontSize="11"
        fontWeight="600"
      >
        {days} days
      </text>
      {/* A little daisy left on the grave. */}
      <path d="M48 104c6-2 12-4 18-4" strokeWidth={2} />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <ellipse
          key={angle}
          cx="70"
          cy="91"
          rx="2.4"
          ry="4"
          transform={`rotate(${angle} 70 96)`}
          className="fill-surface"
          strokeWidth={1.5}
        />
      ))}
      <circle
        cx="70"
        cy="96"
        r="2.6"
        className="fill-flame-core"
        strokeWidth={1.5}
      />
    </svg>
  );
}

/**
 * The streak funeral (PLAN 3.13): a tiny tombstone for a lost streak and a
 * comeback challenge, shown for a few days after the miss.
 */
export function StreakFuneral({ funeral }: { funeral: StreakFuneral }) {
  const risen = funeral.comeback >= COMEBACK_DAYS;
  return (
    <section
      aria-labelledby="funeral-title"
      className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6"
    >
      <div className="flex items-center gap-4">
        {risen ? (
          <Mascot mood="party" size={104} />
        ) : (
          <Tombstone days={funeral.lost} />
        )}
        <div className="flex flex-col gap-1">
          <h2 id="funeral-title" className="font-serif text-xl font-semibold">
            {risen
              ? "Back from the dead"
              : `Here lies the ${funeral.lost}-day streak`}
          </h2>
          <p className="text-muted text-sm">
            {risen
              ? `The ${funeral.lost}-day streak got a proper funeral, and you got up and studied ${COMEBACK_DAYS} days in a row anyway.`
              : "It had a good run. Papatya brought a daisy."}
          </p>
        </div>
      </div>
      {risen ? null : (
        <div className="bg-accent-soft flex flex-col gap-2 rounded-2xl p-4">
          <p className="font-bold">Comeback challenge</p>
          <p className="text-sm">
            Study {COMEBACK_DAYS} days in a row to rise from the grave.
          </p>
          <div className="flex items-center gap-2">
            <span className="sr-only">
              {funeral.comeback} of {COMEBACK_DAYS} days done
            </span>
            {Array.from({ length: COMEBACK_DAYS }, (_, i) => (
              <span
                key={i}
                aria-hidden="true"
                className={`size-3 rounded-full ${
                  i < funeral.comeback ? "bg-accent" : "bg-surface"
                }`}
              />
            ))}
            <span aria-hidden="true" className="text-sm font-semibold">
              {funeral.comeback}/{COMEBACK_DAYS}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
