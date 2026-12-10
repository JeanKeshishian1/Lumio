import Link from "next/link";

import { ProgressBar } from "@/components/ui/ProgressBar";
import { bossFor } from "@/lib/domain/boss";
import { toPercent } from "@/lib/domain/progress";
import type { LadderNode, SectionNode, TopicNode } from "@/lib/learn/tree";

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
                <ChapterRows
                  key={topic.id}
                  topic={topic}
                  ladder={chapter.ladder.filter(
                    (step) => step.topicIds.at(-1) === topic.id,
                  )}
                />
              ))}
            </ul>
          </li>
        ))}
        <li>
          <ExamRow section={section} />
        </li>
      </ol>
    </details>
  );
}

function hrefFor(topic: TopicNode): string {
  return `/learn/${topic.id.split(".")[0]}/${topic.id}`;
}

/** The section exam, last in the section. */
function ExamRow({ section }: { section: SectionNode }) {
  const { unlocked, passed } = section.exam;
  const badge = passed ? "Beaten" : unlocked ? "Open" : "Locked";
  const boss = bossFor(section.id);
  return (
    <Link
      href={`/learn/${section.id.split(".")[0]}/exam/${section.id}`}
      className="bg-surface-sunken flex min-h-11 items-center gap-3 rounded-2xl px-3 py-2"
    >
      <span
        aria-hidden="true"
        className={`flex size-7 shrink-0 items-center justify-center rounded-full ${
          passed
            ? "bg-accent text-accent-contrast"
            : "bg-accent-soft text-accent-strong"
        }`}
      >
        <svg viewBox="0 0 24 24" width="16" height="16">
          <path
            d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8-4.3-4.1 5.9-.9L12 3Z"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        className={`flex flex-1 flex-col ${unlocked || passed ? "" : "text-muted"}`}
      >
        <span className="font-semibold">
          {boss ? `Boss: ${boss.name}` : "Section exam"}
        </span>
        <span className="text-muted text-xs">
          {passed
            ? `${boss ? "Defeated! " : ""}Exam passed. Fight again any time.`
            : unlocked
              ? "Every chapter is done: the section exam is ready when you are."
              : "The section exam opens when every chapter is complete."}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
          badge === "Open"
            ? "bg-accent-soft text-accent-strong"
            : "bg-surface text-muted"
        }`}
      >
        {badge}
      </span>
    </Link>
  );
}

/** A topic, then any ladder quiz that its topic quiz completes. */
function ChapterRows({
  topic,
  ladder,
}: {
  topic: TopicNode;
  ladder: LadderNode[];
}) {
  return (
    <>
      <TopicRow topic={topic} href={hrefFor(topic)} />
      {ladder.map((step) => (
        <LadderRow key={step.bankId} step={step} />
      ))}
    </>
  );
}

function LadderRow({ step }: { step: LadderNode }) {
  const title = step.quiz === "chapter" ? "Chapter quiz" : "Pair quiz";
  const badge = !step.written
    ? "Soon"
    : step.passed
      ? "Passed"
      : step.unlocked
        ? "Open"
        : "Locked";
  const status = step.passed
    ? "passed"
    : !step.written
      ? "coming soon"
      : step.unlocked
        ? "open"
        : "locked until its topic quizzes are passed";
  return (
    <li>
      <Link
        href={`/learn/${step.bankId.split(".")[0]}/ladder/${step.bankId}`}
        className="hover:bg-surface-sunken -mx-2 flex min-h-11 items-center gap-3 rounded-2xl px-2 py-1"
      >
        <span
          aria-hidden="true"
          className={`flex size-7 shrink-0 items-center justify-center rounded-full ${
            step.passed
              ? "bg-accent text-accent-contrast"
              : "bg-accent-soft text-accent-strong"
          }`}
        >
          <svg viewBox="0 0 24 24" width="16" height="16">
            <path
              d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span
          className={`flex-1 font-semibold ${
            step.written && (step.unlocked || step.passed) ? "" : "text-muted"
          }`}
        >
          {title}
          <span className="sr-only">, {status}</span>
        </span>
        <span
          aria-hidden="true"
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            badge === "Open"
              ? "bg-accent-soft text-accent-strong"
              : "bg-surface-sunken text-muted"
          }`}
        >
          {badge}
        </span>
      </Link>
    </li>
  );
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
