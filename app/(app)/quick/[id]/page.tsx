import type { Metadata } from "next";
import Link from "next/link";

import { QuizRunner } from "@/components/quiz/QuizRunner";
import { PageHeader } from "@/components/shell/PageHeader";
import { getQuickQuestion } from "@/lib/learn/quick";
import { drawFreshQuiz } from "@/lib/quiz/draw";

import { submitQuick } from "./actions";

export const metadata: Metadata = { title: "Quick question · Papatya" };

/** The focused one-question screen a reminder opens (PLAN 3.5). */
export default async function QuickPage({ params }: PageProps<"/quick/[id]">) {
  const { id } = await params;
  const quick = await getQuickQuestion(id);

  if (!quick) {
    return (
      <>
        <PageHeader title="Quick question" />
        <section className="rounded-card bg-accent-soft flex flex-col gap-3 p-6">
          <p>This reminder&apos;s question isn&apos;t here any more.</p>
          <Link
            href="/"
            className="bg-accent text-accent-contrast flex min-h-11 items-center justify-center rounded-full px-6 font-bold"
          >
            Go to Today
          </Link>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader title={quick.isReview ? "Quick review" : "Quick question"}>
        {quick.from ? `From ${quick.from}. ` : ""}
        One question, then you&apos;re done.
      </PageHeader>
      <QuizRunner
        items={drawFreshQuiz([quick.question], 1)}
        onSubmit={submitQuick.bind(null, quick.reminderId)}
        backHref="/"
        backLabel="Back to Today"
        passTitle="Nicely done!"
      />
    </>
  );
}
