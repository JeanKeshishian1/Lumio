import Link from "next/link";

/** Today's weak-spot round, until it's done (PLAN 3.12). */
export function WeakSpotCard({
  count,
  topics,
}: {
  count: number;
  topics: string[];
}) {
  return (
    <section className="rounded-card bg-warn-soft flex items-center gap-4 p-6">
      <div className="flex flex-1 flex-col gap-1">
        <p className="text-warn text-sm font-semibold">Weak-spot practice</p>
        <p className="font-bold">{count} questions on what trips you up</p>
        {topics.length ? (
          <p className="text-muted text-sm">Including {topics.join(", ")}</p>
        ) : null}
      </div>
      <Link
        href="/review/weak"
        className="bg-accent text-accent-contrast inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-5 font-bold"
      >
        Start
      </Link>
    </section>
  );
}
