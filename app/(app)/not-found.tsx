import Link from "next/link";

import { Mascot } from "@/components/fun/Mascot";

/** A topic, quiz or exam that doesn't exist (yet), inside the app shell. */
export default function AppNotFound() {
  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col items-center gap-4 p-8 text-center">
      <Mascot mood="sleepy" />
      <h1 className="font-serif text-3xl font-semibold">
        Papatya can&apos;t find that
      </h1>
      <p className="text-muted">
        It may not be written yet, or the link is old. Everything you&apos;ve
        learned is still here.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Link
          href="/"
          className="bg-accent text-accent-contrast inline-flex min-h-11 items-center justify-center rounded-full px-6 font-bold"
        >
          Back to Today
        </Link>
        <Link
          href="/learn"
          className="bg-surface-sunken inline-flex min-h-11 items-center justify-center rounded-full px-6 font-semibold"
        >
          Learn
        </Link>
      </div>
    </section>
  );
}
