/**
 * Builds the search documents from the committed content, once per Worker
 * instance. Server-only: it loads every topic file.
 */
import { listTopics, loadTopic } from "@/lib/content";

import type { SearchDoc, SearchField } from "./search";

let docs: Promise<SearchDoc[]> | undefined;

/** One search document per written topic, in syllabus order. */
export function getSearchDocs(): Promise<SearchDoc[]> {
  docs ??= build().catch((error: unknown) => {
    docs = undefined;
    throw error;
  });
  return docs;
}

async function build(): Promise<SearchDoc[]> {
  const entries = listTopics();
  const topics = await Promise.all(entries.map((e) => loadTopic(e.topic.id)));
  return entries.flatMap((entry, i) => {
    const topic = topics[i];
    const fields: SearchField[] = [
      { kind: "title", text: entry.topic.title },
      ...entry.topic.subtopics.map((text) => ({
        kind: "subtopic" as const,
        text,
      })),
    ];
    if (topic) {
      topic.explanation.sections.forEach((section, n) => {
        fields.push({ kind: "heading", text: section.heading, part: n + 1 });
        fields.push({ kind: "body", text: section.body, part: n + 1 });
      });
      for (const point of topic.explanation.keyPoints) {
        fields.push({ kind: "keyPoint", text: point });
      }
      for (const card of topic.flashcards) {
        fields.push({
          kind: "flashcard",
          text: `${card.front} — ${card.back}`,
        });
      }
    }
    return [
      {
        topicId: entry.topic.id,
        subjectId: entry.subject.id,
        title: entry.topic.title,
        place: `${entry.subject.title} · ${entry.section.title}`,
        fields,
      },
    ];
  });
}
