import Link from "next/link";

import { ProgressBar } from "@/components/ui/ProgressBar";
import { toPercent } from "@/lib/domain/progress";
import type { SubjectNode } from "@/lib/learn/tree";

/** A subject on the Learn screen: its bar, topic count and what's next. */
export function SubjectCard({ subject }: { subject: SubjectNode }) {
  return (
    <Link
      href={`/learn/${subject.id}`}
      className="rounded-card bg-surface shadow-card flex flex-col gap-3 p-6 transition-transform active:scale-[0.98]"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-2xl font-semibold">{subject.title}</h2>
        <span className="text-accent-strong font-bold">
          {toPercent(subject.fraction)}%
        </span>
      </div>
      <ProgressBar
        fraction={subject.fraction}
        label={`${subject.title} progress`}
      />
      <p className="text-muted text-sm">
        {subject.topicsDone} of {subject.topicCount} topics done
        {subject.upNext ? (
          <>
            {" · "}Up next:{" "}
            <span className="text-text font-semibold">
              {subject.upNext.title}
            </span>
          </>
        ) : null}
      </p>
    </Link>
  );
}
