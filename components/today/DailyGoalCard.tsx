import Link from "next/link";

import { GoalRing } from "@/components/ui/GoalRing";
import { formatMinutes } from "@/lib/domain/schedule";
import type { StudyPlan, SubjectPlanView } from "@/lib/learn/schedule";

function SubjectTarget({ subject }: { subject: SubjectPlanView }) {
  if (subject.remainingMinutes <= 0) {
    return (
      <p>
        <span className="font-semibold">{subject.title}:</span> every topic
        done. Mock exams and your mistakes notebook keep it fresh.
      </p>
    );
  }
  if (subject.reviewing) {
    return (
      <p>
        <span className="font-semibold">{subject.title}:</span> review weeks.
        Finish what&apos;s left, then mock exams and your mistakes notebook.
      </p>
    );
  }
  if (!subject.topics.length) {
    return (
      <p>
        <span className="font-semibold">{subject.title}:</span> nothing new
        today.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-1">
      <p className="font-semibold">
        {subject.title} · {formatMinutes(subject.targetMinutes)}
      </p>
      <ul className="flex flex-col">
        {subject.topics.map((topic) => {
          if (topic.done) {
            return (
              <li
                key={topic.id}
                className="text-muted flex min-h-11 items-center gap-2"
              >
                <span aria-hidden="true" className="text-accent-strong">
                  ✓
                </span>
                <span>
                  Done: {topic.number}. {topic.title}
                </span>
              </li>
            );
          }
          const text = `${topic.finishes ? "Finish" : "Work on"} ${topic.number}. ${topic.title}`;
          return (
            <li key={topic.id}>
              {topic.written ? (
                <Link
                  href={`/learn/${topic.subjectId}/${topic.id}`}
                  className="text-accent-strong inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
                >
                  {text}
                </Link>
              ) : (
                <span className="text-muted inline-flex min-h-11 items-center">
                  {text} (coming soon)
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function paceNote(plan: StudyPlan): string | undefined {
  const active = plan.subjects.filter(
    (s) => s.remainingMinutes > 0 && !s.reviewing,
  );
  if (active.some((s) => s.pace === "behind")) {
    return "A little behind plan, and that's okay: today's goal already spreads the catch-up gently.";
  }
  if (active.length && active.every((s) => s.pace === "ahead")) {
    return "Ahead of plan. Lovely work!";
  }
  return undefined;
}

/**
 * Today's goal (PLAN 3.8 and 3.10): a ring for today's study time, and
 * which topics today's target reaches in each subject.
 */
export function DailyGoalCard({ plan }: { plan: StudyPlan }) {
  const note = paceNote(plan);
  const restDay = plan.budgetMinutes === 0 && plan.targetMinutes === 0;
  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6">
      <div className="flex items-center gap-5">
        <GoalRing fraction={plan.fraction} label="Today's goal" />
        <div className="flex flex-col gap-1">
          <h2 className="font-serif text-2xl font-semibold">
            Today&apos;s goal
          </h2>
          <p className="text-muted text-sm">
            {restDay
              ? "A rest day in your plan. Review still counts for your streak."
              : plan.fraction >= 1
                ? `Goal done: ${formatMinutes(plan.doneTodayMinutes)} of study. 🎉`
                : `${formatMinutes(plan.doneTodayMinutes)} of about ${formatMinutes(plan.targetMinutes)}`}
          </p>
        </div>
      </div>
      {restDay ? null : (
        <div className="flex flex-col gap-3 text-sm">
          {plan.subjects.map((subject) => (
            <SubjectTarget key={subject.id} subject={subject} />
          ))}
        </div>
      )}
      {note ? <p className="text-muted text-sm">{note}</p> : null}
      {plan.overloaded ? (
        <p className="bg-accent-soft rounded-2xl p-4 text-sm">
          Your exam dates need about{" "}
          {plan.weeklyMinutesNeeded
            ? `${formatMinutes(plan.weeklyMinutesNeeded)} a week`
            : "more time than is left"}
          .{" "}
          <Link
            href="/me/schedule"
            className="text-accent-strong font-semibold underline underline-offset-4"
          >
            Adjust your study plan
          </Link>
        </p>
      ) : null}
    </section>
  );
}
