import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { QuizRunner } from "@/components/quiz/QuizRunner";
import { PageHeader } from "@/components/shell/PageHeader";
import { getSubject } from "@/lib/content";
import { bossFor } from "@/lib/domain/boss";
import {
  MISTAKE_SHARE,
  MOCK_EXAM_MIN_TOPICS,
  MOCK_EXAM_MINUTES,
  MOCK_EXAM_SIZE,
} from "@/lib/domain/exams";
import { getMockExam } from "@/lib/learn/exam";
import { drawFreshExam } from "@/lib/quiz/draw";

import { submitMockExam } from "./actions";
import { BackLink } from "@/components/ui/BackLink";

type Props = PageProps<"/learn/[subject]/mock">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const subject = getSubject((await params).subject);
  return {
    title: subject ? `${subject.title} mock exam · Papatya` : "Papatya",
  };
}

export default async function MockExamPage({ params }: Props) {
  const { subject: subjectId } = await params;
  const exam = await getMockExam(subjectId);
  if (!exam) notFound();
  const subjectHref = `/learn/${subjectId}`;
  const title = `${exam.subject.title} mock exam`;
  const boss = bossFor(subjectId);

  const back = <BackLink href={subjectHref}>{exam.subject.title}</BackLink>;

  if (!exam.open) {
    return (
      <>
        {back}
        <PageHeader title={title} />
        <section className="rounded-card bg-accent-soft flex flex-col gap-2 p-6">
          <p className="text-accent-strong text-sm font-semibold">
            Not open yet
          </p>
          <p>
            A mock exam asks about topics whose quiz you have passed. Pass{" "}
            {MOCK_EXAM_MIN_TOPICS} topic quizzes in {exam.subject.title} and it
            opens.
          </p>
        </section>
      </>
    );
  }

  const items = drawFreshExam(
    exam.topics.map((t) => t.questions),
    exam.extra,
    exam.mistakes,
    MOCK_EXAM_SIZE,
    MISTAKE_SHARE,
  );

  return (
    <>
      {back}
      <PageHeader title={title}>
        {items.length} questions in {MOCK_EXAM_MINUTES} minutes, from the{" "}
        {exam.covered} of {exam.total} topics you have passed so far. Questions
        left when time runs out count as wrong.
        {boss ? ` Final boss: ${boss.name}. Pass to beat it.` : ""}
      </PageHeader>
      <QuizRunner
        items={items}
        onSubmit={submitMockExam.bind(null, subjectId)}
        backHref={subjectHref}
        backLabel={`Back to ${exam.subject.title}`}
        passTitle="Mock exam passed!"
        timeLimitMinutes={MOCK_EXAM_MINUTES}
        bossId={subjectId}
      />
    </>
  );
}
