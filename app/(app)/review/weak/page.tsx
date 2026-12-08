import type { Metadata } from "next";

import { QuizRunner } from "@/components/quiz/QuizRunner";
import { PageHeader } from "@/components/shell/PageHeader";
import { BackLink } from "@/components/ui/BackLink";
import { getWeakSpotRound } from "@/lib/learn/weakspots";
import { drawFreshQuiz } from "@/lib/quiz/draw";

import { submitWeakSpots } from "./actions";

export const metadata: Metadata = { title: "Weak spots · Papatya" };

/**
 * Weak-spot practice (PLAN 3.12): today's short round from open mistakes
 * and the lowest-scoring topics.
 */
export default async function WeakSpotsPage() {
  const round = await getWeakSpotRound();
  const items = drawFreshQuiz(
    round.questions.map((q) => q.question),
    round.questions.length,
  );

  return (
    <>
      <BackLink href="/review">Review</BackLink>
      <PageHeader title="Weak spots">
        Today&apos;s round: the things that trip you up most.
      </PageHeader>

      {items.length === 0 ? (
        <section className="rounded-card bg-accent-soft flex flex-col gap-2 p-6">
          <p className="text-accent-strong text-sm font-semibold">
            Nothing weak yet
          </p>
          <p>
            Once you&apos;ve done a few quizzes, the questions you miss and the
            topics you find hardest gather here for a daily round.
          </p>
        </section>
      ) : (
        <>
          <section className="rounded-card bg-surface shadow-card flex flex-col gap-2 p-5 text-sm">
            {round.doneToday ? (
              <p className="text-success font-bold">
                Today&apos;s round is done. Another go never hurts.
              </p>
            ) : null}
            <p>
              {items.length} questions
              {round.fromMistakes
                ? `, ${round.fromMistakes} from your mistakes notebook`
                : ""}
              {round.topics.length ? " and the rest from:" : "."}
            </p>
            {round.topics.length ? (
              <ul className="flex flex-wrap gap-2">
                {round.topics.map((t) => (
                  <li
                    key={t.topicId}
                    className="bg-warn-soft text-warn rounded-full px-3 py-1 font-semibold"
                  >
                    {t.title} · {Math.round(t.score * 100)}%
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
          <QuizRunner
            items={items}
            onSubmit={submitWeakSpots}
            backHref="/review"
            backLabel="Back to Review"
            passTitle="Weak spots, a bit stronger!"
          />
        </>
      )}
    </>
  );
}
