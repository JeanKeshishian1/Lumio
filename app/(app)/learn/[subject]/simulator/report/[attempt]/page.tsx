import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shell/PageHeader";
import { BackLink } from "@/components/ui/BackLink";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getSubject } from "@/lib/content";
import { minutesUsed, type ChapterResult } from "@/lib/domain/simulator";
import { getSimulatorReport } from "@/lib/learn/simulator";
import { learnerTimeZone } from "@/lib/supabase/review";

import { finishedLabel } from "../../format";

export const metadata: Metadata = { title: "Exam report · Papatya" };

/**
 * The report on one simulator go (PLAN 3.12): the score, then every chapter
 * from weakest to strongest, the weak ones with their topics to revisit.
 */
export default async function SimulatorReportPage({
  params,
}: PageProps<"/learn/[subject]/simulator/report/[attempt]">) {
  const { subject: subjectId, attempt: attemptId } = await params;
  const subject = getSubject(subjectId);
  if (!subject) notFound();
  const [report, zone] = await Promise.all([
    getSimulatorReport(subject, attemptId),
    learnerTimeZone(),
  ]);
  if (!report) notFound();

  const titles = new Map(
    subject.sections.flatMap((s) =>
      s.chapters.flatMap((c) => c.topics.map((t) => [t.id, t.title] as const)),
    ),
  );
  const asked = report.chapters.filter((c) => c.asked > 0);
  const weak = asked.filter((c) => c.weak);
  const fine = asked.filter((c) => !c.weak);
  const skipped = report.chapters.length - asked.length;
  const minutes = minutesUsed(report.startedAt, report.finishedAt);
  const home = `/learn/${subject.id}/simulator`;

  return (
    <>
      <BackLink href={home}>Exam simulator</BackLink>
      <PageHeader title="Exam report">
        {subject.title} · {finishedLabel(report.finishedAt, zone)}
      </PageHeader>

      <section className="rounded-card bg-surface shadow-card flex flex-col items-center gap-2 p-6 text-center">
        <p className="font-serif text-6xl font-semibold">
          {Math.round(report.score * 100)}%
        </p>
        <p className="text-lg font-bold">
          {report.passed ? "Passed" : "Not a pass yet"}
        </p>
        <p className="text-muted">
          {report.correctCount} right of {report.questionCount} answered
          {minutes ? ` in ${minutes} min` : ""}. Questions left when time ran
          out count as wrong in the score.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">
          {weak.length > 0
            ? `Weak chapters (${weak.length})`
            : "No weak chapters this time"}
        </h2>
        {weak.length > 0 ? (
          <p className="text-muted text-sm">
            Below 70% in this go. Reread these topics, then try another go.
          </p>
        ) : (
          <p className="text-muted text-sm">
            Every chapter asked scored 70% or more. Lovely.
          </p>
        )}
        <ul className="flex flex-col gap-3">
          {weak.map((chapter) => (
            <li
              key={chapter.id}
              className="rounded-card bg-surface shadow-card flex flex-col gap-3 p-4"
            >
              <ChapterLine chapter={chapter} />
              <div className="flex flex-wrap gap-2">
                {chapter.topicIds.map((id) => (
                  <Link
                    key={id}
                    href={`/learn/${subject.id}/${id}`}
                    className="bg-accent-soft text-accent-strong flex min-h-11 items-center rounded-full px-4 text-sm font-semibold"
                  >
                    {titles.get(id) ?? id}
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {fine.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">Other chapters</h2>
          <ul className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-4">
            {fine.map((chapter) => (
              <li key={chapter.id}>
                <ChapterLine chapter={chapter} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {skipped > 0 ? (
        <p className="text-muted text-sm">
          {skipped} {skipped === 1 ? "chapter wasn't" : "chapters weren't"}{" "}
          asked this time. Each go picks new questions.
        </p>
      ) : null}

      <Link
        href={`${home}/run`}
        className="bg-accent text-accent-contrast flex min-h-12 items-center justify-center rounded-full px-6 font-bold transition-transform active:scale-95"
      >
        Try another go
      </Link>
    </>
  );
}

function ChapterLine({ chapter }: { chapter: ChapterResult }) {
  const fraction = chapter.fraction ?? 0;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="flex flex-col">
          <span className="font-semibold">{chapter.title}</span>
          <span className="text-muted text-xs">{chapter.sectionTitle}</span>
        </span>
        <span
          className={`shrink-0 text-sm font-bold ${
            chapter.weak ? "text-danger" : "text-success"
          }`}
        >
          {chapter.right}/{chapter.asked}
        </span>
      </div>
      <ProgressBar
        fraction={fraction}
        label={`${chapter.title}: ${chapter.right} of ${chapter.asked} right`}
        size="sm"
      />
    </div>
  );
}
