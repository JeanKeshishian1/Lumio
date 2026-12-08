import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/shell/PageHeader";
import { BackLink } from "@/components/ui/BackLink";
import { getTopicEntry, listTopics, loadTopic } from "@/lib/content";
import { getLessonNotes, type LessonNote } from "@/lib/supabase/notes";

export const metadata: Metadata = { title: "My notes · Papatya" };

/**
 * Every highlight and note the learner made in lessons (PLAN 3.12), grouped
 * by topic in syllabus order, each opening the lesson part it belongs to.
 */
export default async function NotesPage() {
  const notes = (await getLessonNotes()) ?? [];
  const byTopic = new Map<string, LessonNote[]>();
  for (const note of notes) {
    byTopic.set(note.topicId, [...(byTopic.get(note.topicId) ?? []), note]);
  }
  const order = listTopics().map((e) => e.topic.id);
  const topicIds = [...byTopic.keys()].sort(
    (a, b) => order.indexOf(a) - order.indexOf(b),
  );
  const topics = await Promise.all(topicIds.map((id) => loadTopic(id)));

  return (
    <>
      <BackLink href="/review">Review</BackLink>
      <PageHeader title="My notes">
        Your highlights and notes from every lesson.
      </PageHeader>

      {topicIds.length === 0 ? (
        <section className="rounded-card bg-surface shadow-card p-6">
          <p>
            Nothing here yet. In any lesson, select some words to highlight them
            or add a note, and they&apos;ll gather here.
          </p>
        </section>
      ) : (
        topicIds.map((id, t) => {
          const entry = getTopicEntry(id);
          if (!entry) return null;
          const headings = topics[t]?.explanation.sections ?? [];
          return (
            <section
              key={id}
              aria-labelledby={`notes-${id}`}
              className="rounded-card bg-surface shadow-card flex flex-col gap-3 p-5"
            >
              <div>
                <p className="text-accent-strong text-xs font-semibold">
                  {entry.subject.title} · {entry.section.title}
                </p>
                <h2 id={`notes-${id}`} className="text-lg font-bold">
                  {entry.topic.title}
                </h2>
              </div>
              <ul className="flex flex-col gap-2">
                {byTopic.get(id)!.map((note) => (
                  <li key={note.id}>
                    <Link
                      href={`/learn/${entry.subject.id}/${id}#part-${note.part}`}
                      className="bg-surface-sunken hover:bg-accent-soft flex flex-col gap-1 rounded-2xl p-3 text-sm"
                    >
                      <span className="text-muted text-xs font-semibold">
                        {headings[note.part - 1]?.heading ??
                          `Part ${note.part}`}
                      </span>
                      {note.quote ? (
                        <q className="highlight-swatch w-fit rounded px-1 italic">
                          {note.quote}
                        </q>
                      ) : null}
                      {note.body ? (
                        <span className="whitespace-pre-line">{note.body}</span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </>
  );
}
