import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SectionTree } from "@/components/learn/SectionTree";
import { PageHeader } from "@/components/shell/PageHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SIMULATOR_MINUTES, SIMULATOR_SIZE } from "@/lib/domain/simulator";
import { getSubject } from "@/lib/content";
import { bossFor } from "@/lib/domain/boss";
import { toPercent } from "@/lib/domain/progress";
import {
  MOCK_EXAM_MIN_TOPICS,
  MOCK_EXAM_MINUTES,
  MOCK_EXAM_SIZE,
  isMockExamOpen,
} from "@/lib/domain/exams";
import { getLearnerState } from "@/lib/learn/state";
import { buildSubjectTree } from "@/lib/learn/tree";
import { BackLink } from "@/components/ui/BackLink";

export async function generateMetadata({
  params,
}: PageProps<"/learn/[subject]">): Promise<Metadata> {
  const subject = getSubject((await params).subject);
  return { title: subject ? `${subject.title} · Papatya` : "Papatya" };
}

export default async function SubjectPage({
  params,
}: PageProps<"/learn/[subject]">) {
  const subject = getSubject((await params).subject);
  if (!subject) notFound();
  const state = await getLearnerState();
  const tree = buildSubjectTree(subject, state);
  const quizzesPassed = tree.sections
    .flatMap((s) => s.chapters.flatMap((c) => c.topics))
    .filter((t) => state.facts.get(t.id)?.quizPassed).length;
  const mockOpen = isMockExamOpen(quizzesPassed);
  const finalBoss = bossFor(subject.id);
  // Open the first section that isn't finished, so the learner lands where
  // they left off.
  const openId = (tree.sections.find((s) => s.fraction < 1) ?? tree.sections[0])
    .id;

  return (
    <>
      <BackLink href="/learn">Learn</BackLink>
      <PageHeader title={tree.title}>
        {tree.topicsDone} of {tree.topicCount} topics done ·{" "}
        {toPercent(tree.fraction)}%
      </PageHeader>
      <ProgressBar fraction={tree.fraction} label={`${tree.title} progress`} />
      <div className="flex flex-col gap-4">
        {tree.sections.map((section) => (
          <SectionTree
            key={section.id}
            section={section}
            open={section.id === openId}
          />
        ))}
      </div>
      <Link
        href={`/learn/${subject.id}/mock`}
        className="rounded-card bg-surface shadow-card flex min-h-11 flex-col gap-1 p-5"
      >
        <span className="flex items-center justify-between gap-3">
          <span className="text-lg font-bold">Mock exam</span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              mockOpen
                ? "bg-accent-soft text-accent-strong"
                : "bg-surface-sunken text-muted"
            }`}
          >
            {mockOpen ? "Open" : "Locked"}
          </span>
        </span>
        <span className="text-muted text-sm">
          {mockOpen
            ? `Timed practice: ${MOCK_EXAM_SIZE} questions in ${MOCK_EXAM_MINUTES} minutes, from every topic you've passed so far. The clock starts when you open it.`
            : `Timed practice over ${tree.title}. Opens once you've passed ${MOCK_EXAM_MIN_TOPICS} topic quizzes.`}
          {finalBoss ? ` Final boss: ${finalBoss.name}.` : ""}
        </span>
      </Link>
      <Link
        href={`/learn/${subject.id}/simulator`}
        className="rounded-card bg-surface shadow-card flex min-h-11 flex-col gap-1 p-5"
      >
        <span className="text-lg font-bold">Exam simulator</span>
        <span className="text-muted text-sm">
          The whole of {tree.title} like the real exam: {SIMULATOR_SIZE}{" "}
          questions from every chapter in {SIMULATOR_MINUTES} minutes, new ones
          every go, then a report on your weak chapters.
        </span>
      </Link>
    </>
  );
}
