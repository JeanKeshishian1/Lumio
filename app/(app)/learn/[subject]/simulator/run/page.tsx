import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { QuizRunner } from "@/components/quiz/QuizRunner";
import { PageHeader } from "@/components/shell/PageHeader";
import { BackLink } from "@/components/ui/BackLink";
import { getSubject } from "@/lib/content";
import { SIMULATOR_MINUTES, SIMULATOR_SIZE } from "@/lib/domain/simulator";
import { getSimulatorBanks } from "@/lib/learn/simulator";
import { drawFreshSimulator } from "@/lib/quiz/draw";

import { submitSimulator } from "./actions";

type Props = PageProps<"/learn/[subject]/simulator/run">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const subject = getSubject((await params).subject);
  return {
    title: subject ? `${subject.title} exam simulator · Papatya` : "Papatya",
  };
}

/** A simulator go: fresh questions from every chapter, on the clock. */
export default async function SimulatorRunPage({ params }: Props) {
  const { subject: subjectId } = await params;
  const banks = await getSimulatorBanks(subjectId);
  if (!banks) notFound();
  const items = drawFreshSimulator(banks.chapters, SIMULATOR_SIZE);
  const home = `/learn/${subjectId}/simulator`;

  return (
    <>
      <BackLink href={home}>Exam simulator</BackLink>
      <PageHeader title={`${banks.subject.title} exam`}>
        {items.length} questions in {SIMULATOR_MINUTES} minutes, from every
        chapter. Questions left when time runs out count as wrong.
      </PageHeader>
      <QuizRunner
        items={items}
        onSubmit={submitSimulator.bind(null, subjectId)}
        backHref={home}
        backLabel="Back to the simulator"
        passTitle="Exam passed!"
        timeLimitMinutes={SIMULATOR_MINUTES}
      />
    </>
  );
}
