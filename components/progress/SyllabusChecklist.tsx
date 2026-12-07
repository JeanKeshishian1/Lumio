import Link from "next/link";

import { TopicCheck } from "@/components/learn/TopicCheck";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { toPercent } from "@/lib/domain/progress";
import type { SubjectNode } from "@/lib/learn/tree";

/**
 * The whole syllabus as a checklist (PLAN 3.9): each section folds open
 * to its chapters and topics, with a tick for every finished topic.
 */
export function SyllabusChecklist({ subjects }: { subjects: SubjectNode[] }) {
  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6">
      <h2 className="font-serif text-xl font-semibold">Syllabus checklist</h2>
      {subjects.map((subject) => (
        <div key={subject.id} className="flex flex-col gap-2">
          <h3 className="text-muted text-sm font-semibold">{subject.title}</h3>
          {subject.sections.map((section) => (
            <details key={section.id} className="group">
              <summary className="hover:bg-surface-sunken -mx-2 flex min-h-11 cursor-pointer list-none flex-col justify-center gap-1 rounded-2xl px-2 py-2">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">
                    <span
                      aria-hidden="true"
                      className="text-muted mr-1 inline-block transition-transform group-open:rotate-90 motion-reduce:transition-none"
                    >
                      ›
                    </span>
                    {section.title}
                  </span>
                  <span className="text-muted text-sm tabular-nums">
                    {section.topicsDone}/{section.topicCount} ·{" "}
                    {toPercent(section.fraction)}%
                  </span>
                </span>
                <ProgressBar
                  fraction={section.fraction}
                  label={`${section.title} progress`}
                  size="sm"
                />
              </summary>
              <div className="flex flex-col gap-3 py-2 pl-4">
                {section.chapters.map((chapter) => (
                  <div key={chapter.id} className="flex flex-col">
                    <p className="text-muted text-xs font-semibold">
                      {chapter.title} · {toPercent(chapter.fraction)}%
                    </p>
                    <ul>
                      {chapter.topics.map((topic) => {
                        const row = (
                          <>
                            <TopicCheck
                              fraction={topic.fraction}
                              complete={topic.complete}
                            />
                            <span className="flex-1">
                              {topic.number}. {topic.title}
                            </span>
                            <span className="sr-only">
                              {topic.complete
                                ? "done"
                                : `${toPercent(topic.fraction)}% done`}
                            </span>
                          </>
                        );
                        return (
                          <li key={topic.id}>
                            {topic.written ? (
                              <Link
                                href={`/learn/${subject.id}/${topic.id}`}
                                className="hover:bg-surface-sunken -mx-2 flex min-h-11 items-center gap-3 rounded-2xl px-2 text-sm"
                              >
                                {row}
                              </Link>
                            ) : (
                              <span className="text-muted -mx-2 flex min-h-11 items-center gap-3 px-2 text-sm">
                                {row}
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      ))}
    </section>
  );
}
