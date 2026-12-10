import Link from "next/link";

import { MYSTERY_BONUS_XP } from "@/lib/domain/mystery";

/** Today's mystery question, until it's answered (PLAN 3.14). */
export function MysteryCard() {
  return (
    <section className="rounded-card bg-accent-soft flex items-center gap-4 p-6">
      <span
        aria-hidden="true"
        className="text-accent-strong font-serif text-4xl font-semibold"
      >
        ?
      </span>
      <div className="flex flex-1 flex-col gap-1">
        <p className="text-accent-strong text-sm font-semibold">
          Mystery question
        </p>
        <p className="font-bold">One question, one go</p>
        <p className="text-muted text-sm">
          From anything you&apos;ve learned. Right first time: +
          {MYSTERY_BONUS_XP} XP.
        </p>
      </div>
      <Link
        href="/mystery"
        className="bg-accent text-accent-contrast inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-5 font-bold"
      >
        Reveal
      </Link>
    </section>
  );
}
