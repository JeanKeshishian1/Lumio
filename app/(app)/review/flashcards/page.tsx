import type { Metadata } from "next";

import { FlashcardDeck } from "@/components/flashcards/FlashcardDeck";
import { PageHeader } from "@/components/shell/PageHeader";
import { getDueCards } from "@/lib/learn/review";

import { finishCardReview } from "./actions";
import { BackLink } from "@/components/ui/BackLink";

export const metadata: Metadata = { title: "Review flashcards · Papatya" };

export default async function ReviewFlashcardsPage() {
  const cards = await getDueCards();

  return (
    <>
      <BackLink href="/review">Review</BackLink>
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
