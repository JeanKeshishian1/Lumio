import type { Metadata } from "next";

import { QuizRunner } from "@/components/quiz/QuizRunner";
import { PageHeader } from "@/components/shell/PageHeader";
import { getSessionQuestions } from "@/lib/learn/review";
import { readScope, scopeTitle } from "@/lib/learn/scope";
import { drawFreshQuiz } from "@/lib/quiz/draw";

import { submitReview } from "./actions";
import { BackLink } from "@/components/ui/BackLink";

export const metadata: Metadata = { title: "Review questions · Papatya" };

export default async function ReviewQuestionsPage({
  searchParams,
}: PageProps<"/review/questions">) {
  const params = await searchParams;
  const fromNotebook = params.from === "notebook";
  const scope = fromNotebook ? readScope(params.scope) : undefined;
  const questions = await getSessionQuestions(fromNotebook, scope);
  const items = drawFreshQuiz(
    questions.map((q) => q.question),
    questions.length,
  );
  const backHref = fromNotebook
    ? `/review/mistakes${scope ? `?scope=${scope}` : ""}`
    : "/review";

  return (
    <>
      <BackLink href={backHref}>
        {fromNotebook ? "Mistakes notebook" : "Review"}
      </BackLink>
      <PageHeader title={scope ? `Review: ${scopeTitle(scope)}` : "Review"}>
        {fromNotebook
          ? "Questions from your notebook that aren't mastered yet."
          : "Questions you missed before, back for another look."}
      </PageHeader>
      {items.length === 0 ? (
        <section className="rounded-card bg-accent-soft flex flex-col gap-2 p-6">
          <p className="text-accent-strong text-sm font-semibold">All clear</p>
          <p>Nothing to review right now. Lovely.</p>
        </section>
      ) : (
        <QuizRunner
          items={items}
          onSubmit={submitReview.bind(null, scope)}
          backHref={backHref}
          backLabel={fromNotebook ? "Back to the notebook" : "Back to Review"}
          passTitle="Review done!"
        />
      )}
    </>
  );
}
