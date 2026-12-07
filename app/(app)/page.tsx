import Link from "next/link";

import { StreakCard } from "@/components/fun/StreakCard";
import { PageHeader } from "@/components/shell/PageHeader";
import { getStreak } from "@/lib/learn/streak";

export default async function TodayPage() {
  const streak = await getStreak();
  return (
    <>
      <PageHeader title="Today">
        Your daily plan and reviews will live here.
      </PageHeader>

      {streak ? <StreakCard streak={streak} /> : null}

      {/* A preview of the summary-card style the Today screen will use. */}
      <section className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6">
        <p className="text-muted text-sm font-semibold">Topics done</p>
        <p className="font-serif text-6xl font-semibold">0</p>
        <p>A calm start is still a start.</p>
        <Link
          href="/learn"
          className="bg-accent text-accent-contrast inline-flex min-h-11 items-center justify-center rounded-full px-6 font-bold transition-transform active:scale-95"
        >
          Start learning
        </Link>
      </section>
    </>
  );
}
