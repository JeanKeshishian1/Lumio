import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { QuizRunner } from "@/components/quiz/QuizRunner";
import { PageHeader } from "@/components/shell/PageHeader";
import { getTopicEntry, loadTopic } from "@/lib/content";
import { TOPIC_QUIZ_SIZE, drawFreshQuiz } from "@/lib/quiz/draw";

import { submitTopicQuiz } from "../actions";

type Props = PageProps<"/learn/[subject]/[topic]/quiz">;

async function topicFor(params: Props["params"]) {
  const { subject, topic: id } = await params;
  const entry = getTopicEntry(id);
  if (!entry || entry.subject.id !== subject) return undefined;
  return loadTopic(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = await topicFor(params);
  return { title: topic ? `Quiz: ${topic.title} · Lumio` : "Lumio" };
}

export default async function TopicQuizPage({ params }: Props) {
  const topic = await topicFor(params);
  if (!topic) notFound();
  // A new set of questions on every visit.
  await connection();
  const items = drawFreshQuiz(topic.questions, TOPIC_QUIZ_SIZE);
  if (items.length === 0) notFound();
  const topicHref = `/learn/${topic.subjectId}/${topic.id}`;

  return (
    <>
      <Link
        href={topicHref}
        className="text-accent-strong -ml-2 inline-flex min-h-11 w-fit items-center rounded-full px-2 font-semibold"
      >
        ← {topic.title}
      </Link>
      <PageHeader title="Topic quiz">
        {items.length} questions. Each answer is explained right away.
      </PageHeader>
      <QuizRunner
        items={items}
        onSubmit={submitTopicQuiz.bind(null, topic.id)}
        backHref={topicHref}
        topicId={topic.id}
      />
    </>
  );
}
