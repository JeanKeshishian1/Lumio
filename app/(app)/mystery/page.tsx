import type { Metadata } from "next";
import Link from "next/link";

import { QuizRunner } from "@/components/quiz/QuizRunner";
import { PageHeader } from "@/components/shell/PageHeader";
import { BackLink } from "@/components/ui/BackLink";
import { MYSTERY_BONUS_XP } from "@/lib/domain/mystery";
import { getMysteryToday } from "@/lib/learn/mystery";
import { drawFreshQuiz } from "@/lib/quiz/draw";

import { submitMystery } from "./actions";

export const metadata: Metadata = { title: "Mystery question · Papatya" };

/** The daily mystery question (PLAN 3.14): one go, bonus XP if right. */
export default async function MysteryPage() {
  const today = await getMysteryToday();
  const back = <BackLink href="/">Today</BackLink>;

  if (!today.question) {
    return (
      <>
        {back}
        <PageHeader title="Mystery question" />
        <section className="rounded-card bg-accent-soft flex flex-col gap-2 p-6">
          <p className="text-accent-strong text-sm font-semibold">
            Nothing to ask yet
          </p>
          <p>
            The mystery question comes from topics you&apos;ve already learned.
            Read your first lesson and it starts tomorrow, or right away.
          </p>
        </section>
      </>
    );
  }

  if (today.answered) {
    return (
      <>
        {back}
        <PageHeader title="Mystery question" />
        <section
          className={`rounded-card flex flex-col gap-3 p-6 ${
            today.answered.passed ? "bg-success-soft" : "bg-surface shadow-card"
          }`}
        >
          <p className="font-bold">
            {today.answered.passed
              ? `Solved today: +${MYSTERY_BONUS_XP} bonus XP.`
              : "Today's mystery got away. It's in your mistakes notebook now."}
          </p>
          <p className="text-muted">A new one appears after midnight.</p>
          <Link
            href="/"
            className="bg-accent text-accent-contrast flex min-h-11 items-center justify-center rounded-full px-6 font-bold"
          >
            Back to Today
          </Link>
        </section>
      </>
    );
  }

  return (
    <>
      {back}
      <PageHeader title="Mystery question">
        One question from anything you&apos;ve learned so far. One go only:
        right on the first try earns +{MYSTERY_BONUS_XP} bonus XP.
      </PageHeader>
      <QuizRunner
        items={drawFreshQuiz([today.question], 1)}
        onSubmit={submitMystery}
        backHref="/"
        backLabel="Back to Today"
        passTitle={`Mystery solved! +${MYSTERY_BONUS_XP} XP`}
        oneTry="Not this time. It's in your mistakes notebook now, and a new mystery appears tomorrow."
      />
    </>
  );
}
