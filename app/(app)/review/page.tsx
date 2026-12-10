import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/shell/PageHeader";
import { getReviewOverview } from "@/lib/learn/review";

export const metadata: Metadata = { title: "Review · Papatya" };

export default async function ReviewPage() {
  const overview = await getReviewOverview();

  return (
    <>
      <PageHeader title="Review">
        A little practice now keeps it fresh later.
      </PageHeader>
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-3">
        <ReviewCard
          title="Questions"
          count={overview.dueQuestions}
          href="/review/questions"
          action="Start review"
        >
          {overview.dueQuestions
            ? `${plural(overview.dueQuestions, "question")} you missed before ${overview.dueQuestions === 1 ? "is" : "are"} due today.`
            : "Nothing due today. Questions you miss come back after 1, 3 and 7 days."}
        </ReviewCard>
        <ReviewCard
          title="Flashcards"
          count={overview.dueCards}
          href="/review/flashcards"
          action="Review cards"
        >
          {overview.dueCards
            ? `${plural(overview.dueCards, "card")} due today.`
            : overview.cards
              ? "No cards due today."
              : "Finish a topic's flashcards and they'll come back here to keep them fresh."}
        </ReviewCard>
        <Link
          href="/review/weak"
          className="rounded-card bg-surface shadow-card flex min-h-11 flex-col gap-1 p-5"
        >
          <span className="flex items-center justify-between gap-3">
            <span className="text-lg font-bold">Weak spots</span>
            <span aria-hidden="true" className="text-accent-strong font-bold">
              →
            </span>
          </span>
          <span className="text-muted text-sm">
            A daily round from your mistakes and your shakiest topics.
          </span>
        </Link>
        <Link
          href="/review/mistakes"
          className="rounded-card bg-surface shadow-card flex min-h-11 flex-col gap-1 p-5"
        >
          <span className="flex items-center justify-between gap-3">
            <span className="text-lg font-bold">Mistakes notebook</span>
            <span aria-hidden="true" className="text-accent-strong font-bold">
              →
            </span>
          </span>
          <span className="text-muted text-sm">
            {overview.openMistakes + overview.mastered === 0
              ? "Every question you miss lands here with the right answer and why."
              : `${plural(overview.openMistakes, "question")} to master · ${overview.mastered} mastered`}
          </span>
        </Link>
        <Link
          href="/review/notes"
          className="rounded-card bg-surface shadow-card flex min-h-11 flex-col gap-1 p-5"
        >
          <span className="flex items-center justify-between gap-3">
            <span className="text-lg font-bold">My notes</span>
            <span aria-hidden="true" className="text-accent-strong font-bold">
              →
            </span>
          </span>
          <span className="text-muted text-sm">
            Highlights and notes from your lessons, all in one place.
          </span>
        </Link>
        <Link
          href="/review/photo"
          className="rounded-card bg-surface shadow-card flex min-h-11 flex-col gap-1 p-5"
        >
          <span className="flex items-center justify-between gap-3">
            <span className="text-lg font-bold">Photo cards</span>
            <span aria-hidden="true" className="text-accent-strong font-bold">
              →
            </span>
          </span>
          <span className="text-muted text-sm">
            Snap a page of your notes and Papatya turns it into flashcards.
          </span>
        </Link>
      </div>
    </>
  );
}

function ReviewCard({
  title,
  count,
  href,
  action,
  children,
}: {
  title: string;
  count: number;
  href: string;
  action: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col gap-3 p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        <span className="text-accent-strong font-serif text-3xl font-semibold">
          {count}
          <span className="sr-only"> due</span>
        </span>
      </div>
      <p className="text-muted text-sm">{children}</p>
      {count > 0 ? (
        <Link
          href={href}
          className="bg-accent text-accent-contrast flex min-h-11 items-center justify-center rounded-full px-6 font-bold"
        >
          {action}
        </Link>
      ) : null}
    </section>
  );
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}
