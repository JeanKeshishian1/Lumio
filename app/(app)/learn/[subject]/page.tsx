import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SectionTree } from "@/components/learn/SectionTree";
import { PageHeader } from "@/components/shell/PageHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getSubject } from "@/lib/content";
import { toPercent } from "@/lib/domain/progress";
import { getLearnerState } from "@/lib/learn/state";
import { buildSubjectTree } from "@/lib/learn/tree";

export async function generateMetadata({
  params,
}: PageProps<"/learn/[subject]">): Promise<Metadata> {
  const subject = getSubject((await params).subject);
  return { title: subject ? `${subject.title} · Lumio` : "Lumio" };
}

export default async function SubjectPage({
  params,
}: PageProps<"/learn/[subject]">) {
  const subject = getSubject((await params).subject);
  if (!subject) notFound();
  const tree = buildSubjectTree(subject, await getLearnerState());
  // Open the first section that isn't finished, so the learner lands where
  // they left off.
  const openId = (tree.sections.find((s) => s.fraction < 1) ?? tree.sections[0])
    .id;

  return (
    <>
      <Link
        href="/learn"
        className="text-accent-strong -ml-2 inline-flex min-h-11 w-fit items-center rounded-full px-2 font-semibold"
      >
        ← Learn
      </Link>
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
    </>
  );
}
