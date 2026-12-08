import type { Metadata } from "next";

import { SubjectCard } from "@/components/learn/SubjectCard";
import { PageHeader } from "@/components/shell/PageHeader";
import { getSubjectTrees } from "@/lib/learn/state";

export const metadata: Metadata = { title: "Learn · Papatya" };

export default async function LearnPage() {
  const subjects = await getSubjectTrees();
  return (
    <>
      <PageHeader title="Learn">
        Biology and Chemistry, one topic at a time.
      </PageHeader>
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2">
        {subjects.map((subject) => (
          <SubjectCard key={subject.id} subject={subject} />
        ))}
      </div>
    </>
  );
}
