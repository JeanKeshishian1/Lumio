import type { Badge } from "@/lib/domain/badges";

/** Every badge: earned ones glow, the rest say how to earn them. */
export function BadgeGrid({ badges }: { badges: Badge[] }) {
  const earned = badges.filter((b) => b.earned).length;
  return (
    <section aria-labelledby="badges" className="flex flex-col gap-3">
      <h2
        id="badges"
        className="flex items-baseline justify-between text-lg font-bold"
      >
        Badges
        <span className="text-muted text-sm font-semibold">
          {earned} of {badges.length}
        </span>
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {badges.map((badge) => (
          <li
            key={badge.id}
            className={`rounded-card flex flex-col items-center gap-2 p-4 text-center ${
              badge.earned ? "bg-accent-soft" : "bg-surface shadow-card"
            }`}
          >
            <span
              aria-hidden="true"
              className={`flex size-12 items-center justify-center rounded-full ${
                badge.earned
                  ? "bg-accent text-accent-contrast"
                  : "bg-surface-sunken text-muted"
              }`}
            >
              <svg viewBox="0 0 24 24" width="24" height="24">
                <circle
                  cx="12"
                  cy="9"
                  r="6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                />
                <path
                  d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span
              className={`font-semibold ${badge.earned ? "" : "text-muted"}`}
            >
              {badge.title}
            </span>
            <span className="text-muted text-xs">
              {badge.earned ? "Earned" : badge.how}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
