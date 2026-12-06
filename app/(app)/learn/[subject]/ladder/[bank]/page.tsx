import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { QuizRunner } from "@/components/quiz/QuizRunner";
import { PageHeader } from "@/components/shell/PageHeader";
import { getTopicEntry } from "@/lib/content";
import { LADDER_QUIZ_SIZE } from "@/lib/domain/ladder";
import { getLadderQuiz } from "@/lib/learn/ladder";
import { drawFreshLadderQuiz } from "@/lib/quiz/draw";

import { submitLadderQuiz } from "./actions";

type Props = PageProps<"/learn/[subject]/ladder/[bank]">;

function titleOf(quiz: "pair1" | "pair2" | "chapter"): string {
  return quiz === "chapter" ? "Chapter quiz" : "Pair quiz";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { bank } = await params;
  const quiz = await getLadderQuiz(bank);
  return {
    title: quiz
      ? `${titleOf(quiz.step.quiz)}: ${quiz.chapter.title} · Lumio`
      : "Lumio",
  };
}

export default async function LadderQuizPage({ params }: Props) {
  const { subject, bank } = await params;
  const quiz = await getLadderQuiz(bank);
  if (!quiz || !bank.startsWith(`${subject}.`)) notFound();
  const subjectHref = `/learn/${subject}`;
  const topicTitles = quiz.step.topicIds.map(
    (id) => getTopicEntry(id)?.topic.title ?? id,
  );

  const back = (
    <Link
      href={subjectHref}
      className="text-accent-strong -ml-2 inline-flex min-h-11 w-fit items-center rounded-full px-2 font-semibold"
    >
      ← {quiz.chapter.title}
    </Link>
  );

  if (!quiz.step.unlocked) {
    return (
      <>
        {back}
        <PageHeader title={titleOf(quiz.step.quiz)} />
        <section className="rounded-card bg-accent-soft flex flex-col gap-2 p-6">
          <p className="text-accent-strong text-sm font-semibold">
            Not open yet
          </p>
          <p>
            Pass the topic quizzes of {topicTitles.join(" and ")} first, then
            this quiz brings them together.
          </p>
        </section>
      </>
    );
  }

  const items = drawFreshLadderQuiz(
    quiz.bank.questions,
    quiz.topics.map((t) => t.questions),
    LADDER_QUIZ_SIZE[quiz.step.quiz],
  );

  return (
    <>
      {back}
      <PageHeader title={titleOf(quiz.step.quiz)}>
        {items.length} questions across {topicTitles.join(", ")}.
      </PageHeader>
      <QuizRunner
        items={items}
        onSubmit={submitLadderQuiz.bind(null, bank)}
        backHref={subjectHref}
        backLabel="Back to the chapter"
      />
    </>
  );
}
