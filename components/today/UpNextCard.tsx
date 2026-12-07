import Link from "next/link";

import { ProgressBar } from "@/components/ui/ProgressBar";
import { toPercent } from "@/lib/domain/progress";
import type { SubjectNode } from "@/lib/learn/tree";

/**
 * The big card on Today (PLAN 3.8): the next topic in one subject, how far
 * into it the learner is, and Continue. Both subjects run in parallel.
 */
export function UpNextCard({ subject }: { subject: SubjectNode }) {
  const topic = subject.upNext;
  if (!topic) {
    return (
      <section className="rounded-card bg-surface shadow-card flex flex-col gap-2 p-6">
        <p className="text-muted text-sm font-semibold">{subject.title}</p>
        <p className="font-semibold">
          {subject.topicsDone === subject.topicCount
            ? "Every topic done. Time for mock exams!"
            : "You're caught up with every topic written so far."}
        </p>
      </section>
    );
  }
  const started = topic.fraction > 0;
  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-muted text-sm font-semibold">
          {subject.title} · topic {topic.number}
        </p>
        <p className="text-accent-strong text-sm font-bold">
          {toPercent(topic.fraction)}%
        </p>
      </div>
      <h2 className="font-serif text-2xl font-semibold">{topic.title}</h2>
      <ProgressBar
        fraction={topic.fraction}
        label={`${topic.title} progress`}
      />
      <Link
        href={`/learn/${subject.id}/${topic.id}`}
        className="bg-accent text-accent-contrast inline-flex min-h-11 items-center justify-center rounded-full px-6 font-bold transition-transform active:scale-95"
      >
        {started ? "Continue" : "Start"}
      </Link>
    </section>
  );
}
