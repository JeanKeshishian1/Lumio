import Link from "next/link";

/** On Sunday evening and Monday, Today links to the weekly recap (PLAN 3.12). */
export function RecapCard() {
  return (
    <Link
      href="/progress/recap"
      className="rounded-card bg-accent-soft flex min-h-11 items-center justify-between gap-4 p-6"
    >
      <span className="flex flex-col gap-1">
        <span className="text-accent-strong text-sm font-semibold">
          Weekly recap
        </span>
        <span className="font-bold">Your week with Papatya is ready</span>
      </span>
      <span aria-hidden="true" className="text-accent-strong text-xl font-bold">
        →
      </span>
    </Link>
  );
}
