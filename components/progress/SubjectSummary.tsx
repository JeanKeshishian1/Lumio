import Link from "next/link";

import { ProgressBar } from "@/components/ui/ProgressBar";
import { toPercent } from "@/lib/domain/progress";
import type { SubjectPlanView } from "@/lib/learn/schedule";
import type { SubjectNode } from "@/lib/learn/tree";

const PACE = {
  ahead: "Ahead of plan",
  "on-track": "On track",
  behind: "A little behind",
} as const;

/**
 * A subject on Progress (PLAN 3.9): how much is done, the exam countdown,
 * the pace against the study plan and the mock exam.
 */
export function SubjectSummary({
  subject,
  plan,
}: {
  subject: SubjectNode;
  plan: SubjectPlanView | undefined;
}) {
  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-2xl font-semibold">{subject.title}</h2>
        <span className="text-accent-strong font-serif text-3xl font-semibold">
          {toPercent(subject.fraction)}%
        </span>
      </div>
      <ProgressBar
        fraction={subject.fraction}
        label={`${subject.title} progress`}
      />
      <p className="text-muted text-sm">
        {subject.topicsDone} of {subject.topicCount} topics done
      </p>
      {plan ? (
        <ul className="flex flex-wrap gap-2 text-xs font-semibold">
          {plan.daysLeft >= 0 ? (
            <li className="bg-accent-soft text-accent-strong rounded-full px-3 py-1">
              Exam in {plan.daysLeft} day{plan.daysLeft === 1 ? "" : "s"}
            </li>
          ) : null}
          {plan.remainingMinutes > 0 ? (
            <li className="bg-surface-sunken rounded-full px-3 py-1">
              {plan.reviewing ? "Review weeks" : PACE[plan.pace]}
            </li>
          ) : null}
        </ul>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Link
          href={`/learn/${subject.id}/mock`}
          className="bg-accent text-accent-contrast inline-flex min-h-11 items-center justify-center rounded-full px-5 font-bold"
        >
          Mock exam
        </Link>
        <Link
          href="/me/schedule"
          className="bg-surface-sunken inline-flex min-h-11 items-center justify-center rounded-full px-5 font-semibold"
        >
          Study plan
        </Link>
      </div>
    </section>
  );
}
