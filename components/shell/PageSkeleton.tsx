/**
 * What a screen shows the moment it's tapped, while its data loads: soft
 * shapes where the title and cards will be (route loading.tsx files). It
 * pulses gently; reduced motion keeps it still (globals.css).
 */
export function PageSkeleton({
  back = false,
  cards = 3,
}: {
  /** Topic and other inner pages start with a back pill. */
  back?: boolean;
  cards?: number;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex animate-pulse flex-col gap-6"
    >
      <span className="sr-only">Loading…</span>
      {back ? (
        <div
          aria-hidden="true"
          className="bg-accent-soft h-11 w-32 rounded-full"
        />
      ) : null}
      <div aria-hidden="true" className="flex flex-col gap-3">
        <div className="bg-surface-sunken h-4 w-28 rounded-full" />
        <div className="bg-surface-sunken h-9 w-3/4 rounded-full" />
      </div>
      {Array.from({ length: cards }, (_, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="rounded-card bg-surface shadow-card flex flex-col gap-3 p-6"
        >
          <div className="bg-surface-sunken h-5 w-1/2 rounded-full" />
          <div className="bg-surface-sunken h-3 w-full rounded-full" />
          <div className="bg-surface-sunken h-3 w-5/6 rounded-full" />
          {i === 0 ? (
            <div className="bg-surface-sunken mt-2 h-11 w-full rounded-full" />
          ) : null}
        </div>
      ))}
    </div>
  );
}
