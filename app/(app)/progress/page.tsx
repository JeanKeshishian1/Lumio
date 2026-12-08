import type { Metadata } from "next";

import { PageHeader } from "@/components/shell/PageHeader";
import { ActivityChart } from "@/components/progress/ActivityChart";
import { MistakesBySection } from "@/components/progress/MistakesBySection";
import { SubjectSummary } from "@/components/progress/SubjectSummary";
import { SyllabusChecklist } from "@/components/progress/SyllabusChecklist";
import { getProgressOverview } from "@/lib/learn/progress";
import { getStudyPlan } from "@/lib/learn/schedule";
import { getSubjectTrees } from "@/lib/learn/state";

export const metadata: Metadata = { title: "Progress · Papatya" };

/** Progress (docs/PLAN.md 3.9): subjects, activity, mistakes, the syllabus. */
export default async function ProgressPage() {
  const [trees, plan, overview] = await Promise.all([
    getSubjectTrees(),
    getStudyPlan(),
    getProgressOverview(),
  ]);
  return (
    <>
      <PageHeader title="Progress">See how far you&apos;ve come.</PageHeader>
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2">
        {trees.map((subject) => (
          <SubjectSummary
            key={subject.id}
            subject={subject}
            plan={plan?.subjects.find((s) => s.id === subject.id)}
          />
        ))}
      </div>
      {overview ? (
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start">
          <ActivityChart days={overview.activity} />
          <MistakesBySection sections={overview.mistakes} />
        </div>
      ) : null}
      <SyllabusChecklist subjects={trees} />
    </>
  );
}
