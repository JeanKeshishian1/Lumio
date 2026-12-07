import type { Metadata } from "next";
import Link from "next/link";

import { FlashcardDeck } from "@/components/flashcards/FlashcardDeck";
import { PageHeader } from "@/components/shell/PageHeader";
import { getDueCards } from "@/lib/learn/review";

import { finishCardReview } from "./actions";

export const metadata: Metadata = { title: "Review flashcards · Lumio" };

export default async function ReviewFlashcardsPage() {
  const cards = await getDueCards();

  return (
    <>
      <Link
        href="/review"
        className="text-accent-strong -ml-2 inline-flex min-h-11 w-fit items-center rounded-full px-2 font-semibold"
      >
        ← Review
      </Link>
      <PageHeader title="Flashcards">
        Cards due today, from every topic you&apos;ve done.
      </PageHeader>
      {cards.length === 0 ? (
        <section className="rounded-card bg-accent-soft flex flex-col gap-2 p-6">
          <p className="text-accent-strong text-sm font-semibold">All clear</p>
          <p>No cards due today. They&apos;ll be back when it&apos;s time.</p>
        </section>
      ) : (
        <FlashcardDeck
          cards={cards}
          onFinish={finishCardReview}
          backHref="/review"
          backLabel="Back to Review"
        />
      )}
    </>
  );
}
