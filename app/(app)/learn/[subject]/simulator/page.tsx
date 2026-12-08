import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shell/PageHeader";
import { BackLink } from "@/components/ui/BackLink";
import { getSubject } from "@/lib/content";
import {
  SIMULATOR_MINUTES,
  SIMULATOR_SIZE,
  minutesUsed,
} from "@/lib/domain/simulator";
import { getSimulatorHistory } from "@/lib/learn/simulator";
import { learnerTimeZone } from "@/lib/supabase/review";

import { finishedLabel } from "./format";

type Props = PageProps<"/learn/[subject]/simulator">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const subject = getSubject((await params).subject);
  return {
    title: subject ? `${subject.title} exam simulator · Papatya` : "Papatya",
  };
}

/**
 * The exam simulator (PLAN 3.12): what a go is like, a Start button and the
 * learner's past goes, each linking to its report.
 */
export default async function SimulatorPage({ params }: Props) {
  const { subject: subjectId } = await params;
  const subject = getSubject(subjectId);
  if (!subject) notFound();
  const [history, zone] = await Promise.all([
    getSimulatorHistory(subject.id),
    learnerTimeZone(),
  ]);
  const best = Math.max(0, ...history.map((a) => a.score));

  return (
    <>
      <BackLink href={`/learn/${subject.id}`}>{subject.title}</BackLink>
      <PageHeader title="Exam simulator">
        The whole of {subject.title} like the real exam: {SIMULATOR_SIZE}{" "}
        questions from every chapter, studied yet or not, in {SIMULATOR_MINUTES}{" "}
        minutes. New questions every go, and a report on your weakest chapters
        at the end.
      </PageHeader>

      <section className="rounded-card bg-accent-soft flex flex-col gap-3 p-6">
        <p className="text-accent-strong text-sm font-semibold">
          Before you start
        </p>
        <p>
          Find {SIMULATOR_MINUTES} quiet minutes. The clock starts when you
          press Start, and leaving the page drops the go. Questions left when
          time runs out count as wrong. You need 70% to pass.
        </p>
        <Link
          href={`/learn/${subject.id}/simulator/run`}
          className="bg-accent text-accent-contrast flex min-h-12 items-center justify-center rounded-full px-6 font-bold transition-transform active:scale-95"
        >
          Start the exam
        </Link>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Your goes</h2>
        {history.length === 0 ? (
          <p className="text-muted">
            None yet. Your scores and reports will show up here.
          </p>
        ) : (
          <>
            <p className="text-muted text-sm">
              Best so far: {Math.round(best * 100)}%
            </p>
            <ul className="flex flex-col gap-2">
              {history.map((attempt) => {
                const minutes = minutesUsed(
                  attempt.startedAt,
                  attempt.finishedAt,
                );
                return (
                  <li key={attempt.id}>
                    <Link
                      href={`/learn/${subject.id}/simulator/report/${attempt.id}`}
                      className="rounded-card bg-surface shadow-card flex min-h-11 items-center justify-between gap-3 p-4"
                    >
                      <span className="flex flex-col">
                        <span className="font-semibold">
                          {finishedLabel(attempt.finishedAt, zone)}
                        </span>
                        <span className="text-muted text-sm">
                          {attempt.correctCount} right of{" "}
                          {attempt.questionCount} answered
                          {minutes ? ` · ${minutes} min` : ""}
                        </span>
                      </span>
                      <span
                        className={`font-serif text-2xl font-semibold ${
                          attempt.passed ? "text-success" : "text-accent-strong"
                        }`}
                      >
                        {Math.round(attempt.score * 100)}%
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </>
  );
}
