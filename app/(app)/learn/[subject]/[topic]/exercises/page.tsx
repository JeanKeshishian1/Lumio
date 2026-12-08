import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ExerciseSet } from "@/components/exercises/ExerciseSet";
import { PageHeader } from "@/components/shell/PageHeader";
import { getTopicEntry, loadTopic } from "@/lib/content";

import { finishExercises } from "../actions";
import { BackLink } from "@/components/ui/BackLink";

type Props = PageProps<"/learn/[subject]/[topic]/exercises">;

async function topicFor(params: Props["params"]) {
  const { subject, topic: id } = await params;
  const entry = getTopicEntry(id);
  if (!entry || entry.subject.id !== subject) return undefined;
  return loadTopic(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = await topicFor(params);
  return { title: topic ? `Exercises: ${topic.title} · Papatya` : "Papatya" };
}

export default async function ExercisesPage({ params }: Props) {
  const topic = await topicFor(params);
  if (!topic || topic.exercises.length === 0) notFound();
  const topicHref = `/learn/${topic.subjectId}/${topic.id}`;

  return (
    <>
      <BackLink href={topicHref}>{topic.title}</BackLink>
      <PageHeader title="Practice">
        Work each one out on paper, then type your answer.
      </PageHeader>
      <ExerciseSet
        exercises={topic.exercises}
        onFinish={finishExercises.bind(null, topic.id)}
        backHref={topicHref}
      />
    </>
  );
}
