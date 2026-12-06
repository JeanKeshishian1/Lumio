import Link from "next/link";

import { ProgressBar } from "@/components/ui/ProgressBar";
import { toPercent } from "@/lib/domain/progress";
import type { SectionNode, TopicNode } from "@/lib/learn/tree";

import { TopicCheck } from "./TopicCheck";

/**
 * One section of a subject, folded open or closed, with its chapters and
 * topics. Each level has its own bar; each topic its checkbox.
 */
export function SectionTree({
  section,
  open,
}: {
  section: SectionNode;
  open: boolean;
}) {
  return (
    <details
      open={open}
      className="group rounded-card bg-surface shadow-card overflow-hidden"
    >
      <summary className="flex min-h-11 cursor-pointer list-none flex-col gap-2 p-5 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center justify-between gap-3">
          <span className="text-lg font-bold">{section.title}</span>
          <span className="text-muted flex items-center gap-2 text-sm font-semibold">
            {section.topicsDone}/{section.topicCount}
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              aria-hidden="true"
              className="transition-transform group-open:rotate-180"
            >
              <path
                d="m6 9 6 6 6-6"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </span>
        <ProgressBar
          fraction={section.fraction}
          label={`${section.title} progress`}
        />
      </summary>

      <ol className="flex flex-col gap-5 px-5 pb-5">
        {section.chapters.map((chapter, i) => (
          <li key={chapter.id} className="flex flex-col gap-2">
            <div className="flex flex-col gap-1.5">
              <p className="flex items-baseline justify-between gap-3 text-sm">
                <span>
                  <span className="text-muted font-semibold">
                    Chapter {i + 1} ·{" "}
                  </span>
                  <span className="font-bold">{chapter.title}</span>
                </span>
                <span className="text-muted font-semibold">
                  {toPercent(chapter.fraction)}%
                </span>
              </p>
              <ProgressBar
                size="sm"
                fraction={chapter.fraction}
                label={`Chapter ${i + 1}, ${chapter.title}, progress`}
              />
            </div>
            <ul className="flex flex-col">
              {chapter.topics.map((topic) => (
                <TopicRow key={topic.id} topic={topic} href={hrefFor(topic)} />
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </details>
  );
}

function hrefFor(topic: TopicNode): string {
  return `/learn/${topic.id.split(".")[0]}/${topic.id}`;
}

function TopicRow({ topic, href }: { topic: TopicNode; href: string }) {
  const status = topic.complete
    ? "done"
    : topic.fraction > 0
      ? `${toPercent(topic.fraction)}% done`
      : topic.written
        ? "not started"
        : "coming soon";
  return (
    <li>
      <Link
        href={href}
        className="hover:bg-surface-sunken -mx-2 flex min-h-11 items-center gap-3 rounded-2xl px-2 py-1"
      >
        <TopicCheck fraction={topic.fraction} complete={topic.complete} />
        <span className="flex flex-1 flex-col">
          <span className={topic.written ? "" : "text-muted"}>
            <span className="text-muted tabular-nums">{topic.number}. </span>
            {topic.title}
          </span>
          <span className="sr-only">, {status}</span>
        </span>
        {!topic.written ? (
          <span
            aria-hidden="true"
            className="bg-surface-sunken text-muted rounded-full px-2.5 py-0.5 text-xs font-semibold"
          >
            Soon
          </span>
        ) : null}
      </Link>
    </li>
  );
}
