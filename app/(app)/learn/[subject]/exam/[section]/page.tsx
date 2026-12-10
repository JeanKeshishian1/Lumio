import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { QuizRunner } from "@/components/quiz/QuizRunner";
import { PageHeader } from "@/components/shell/PageHeader";
import { getSection } from "@/lib/content";
import { bossFor } from "@/lib/domain/boss";
import { MISTAKE_SHARE, SECTION_EXAM_SIZE } from "@/lib/domain/exams";
import { getSectionExam } from "@/lib/learn/exam";
import { drawFreshExam } from "@/lib/quiz/draw";

import { submitSectionExam } from "./actions";
import { BackLink } from "@/components/ui/BackLink";

type Props = PageProps<"/learn/[subject]/exam/[section]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const section = getSection((await params).section);
  return { title: section ? `${section.title} exam · Papatya` : "Papatya" };
}

export default async function SectionExamPage({ params }: Props) {
  const { subject, section: sectionId } = await params;
  if (!sectionId.startsWith(`${subject}.`)) notFound();
  const exam = await getSectionExam(sectionId);
  if (!exam) notFound();
  const subjectHref = `/learn/${subject}`;

  const back = <BackLink href={subjectHref}>{exam.subject.title}</BackLink>;
  const title = `${exam.section.title} exam`;
  const boss = bossFor(sectionId);

  if (!exam.unlocked) {
    return (
      <>
        {back}
        <PageHeader title={title} />
        <section className="rounded-card bg-accent-soft flex flex-col gap-2 p-6">
          <p className="text-accent-strong text-sm font-semibold">
            Not open yet
          </p>
          <p>
            Finish every chapter of {exam.section.title} first: its topics and
            its chapter quizzes. Then this exam brings the whole section
            together
            {boss ? `, and ${boss.name} ${boss.epithet} waits for you` : ""}.
          </p>
        </section>
      </>
    );
  }

  const items = drawFreshExam(
    exam.topics.map((t) => t.questions),
    exam.extra,
    exam.mistakes,
    SECTION_EXAM_SIZE,
    MISTAKE_SHARE,
  );

  return (
    <>
      {back}
      <PageHeader title={title}>
        {items.length} questions from every chapter, with extra care for the
        ones you missed before.
        {boss
          ? ` Boss battle: every right answer hits ${boss.name}. Pass to win.`
          : ""}
      </PageHeader>
      <QuizRunner
        items={items}
        onSubmit={submitSectionExam.bind(null, sectionId)}
        backHref={subjectHref}
        backLabel={`Back to ${exam.subject.title}`}
        passTitle="Exam passed!"
        bossId={sectionId}
      />
    </>
  );
}
