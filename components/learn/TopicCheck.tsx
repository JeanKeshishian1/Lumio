/**
 * A topic's checkbox: an empty ring, a ring partly filled while it's in
 * progress, and a filled circle with a tick once it's complete. Decorative;
 * the row's text says the same for screen readers.
 */
export function TopicCheck({
  fraction,
  complete,
}: {
  fraction: number;
  complete: boolean;
}) {
  if (complete) {
    return (
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" className="fill-success" />
        <path
          d="m7.5 12.5 3 3 6-6.5"
          fill="none"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-surface"
        />
      </svg>
    );
  }
  // An arc showing how much of the topic is done.
  const circumference = 2 * Math.PI * 9.5;
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="9.5"
        fill="none"
        strokeWidth={2}
        className="stroke-border"
      />
      {fraction > 0 ? (
        <circle
          cx="12"
          cy="12"
          r="9.5"
          fill="none"
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={`${fraction * circumference} ${circumference}`}
          transform="rotate(-90 12 12)"
          className="stroke-accent-strong"
        />
      ) : null}
    </svg>
  );
}
