import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FlashcardDeck } from "@/components/flashcards/FlashcardDeck";
import { PageHeader } from "@/components/shell/PageHeader";
import { getTopicEntry, loadTopic } from "@/lib/content";

import { finishFlashcards } from "../actions";
import { BackLink } from "@/components/ui/BackLink";

type Props = PageProps<"/learn/[subject]/[topic]/flashcards">;

async function topicFor(params: Props["params"]) {
  const { subject, topic: id } = await params;
  const entry = getTopicEntry(id);
  if (!entry || entry.subject.id !== subject) return undefined;
  return loadTopic(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = await topicFor(params);
  return { title: topic ? `Flashcards: ${topic.title} · Papatya` : "Papatya" };
}

export default async function FlashcardsPage({ params }: Props) {
  const topic = await topicFor(params);
  if (!topic) notFound();
  const topicHref = `/learn/${topic.subjectId}/${topic.id}`;

  return (
    <>
      <BackLink href={topicHref}>{topic.title}</BackLink>
      <PageHeader title="Flashcards">
        Say the answer in your head, then turn the card over.
      </PageHeader>
      <FlashcardDeck
        cards={topic.flashcards}
        onFinish={finishFlashcards.bind(null, topic.id)}
        backHref={topicHref}
      />
    </>
  );
}
