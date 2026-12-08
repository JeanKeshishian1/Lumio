import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ListenButton } from "@/components/audio/ListenButton";
import { AskPapatya } from "@/components/ask/AskPapatya";
import { savageLines } from "@/content/savage-lines";
import { pickNickname } from "@/lib/savage/lines";
import { getSavageMode } from "@/lib/supabase/savage";
import { Figure } from "@/components/content/Figure";
import { Markdown } from "@/components/content/Markdown";
import { TopicCelebration } from "@/components/fun/TopicCelebration";
import { TopicCheck } from "@/components/learn/TopicCheck";
import { PartNotes } from "@/components/notes/PartNotes";
import { PageHeader } from "@/components/shell/PageHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  getTopicEntry,
  hasTopicFile,
  loadTopic,
  nextTopic,
} from "@/lib/content";
import { spokenMarkdown, spokenPart } from "@/lib/audio/speech";
import { topicFraction } from "@/lib/domain/progress";
import { PASS_MARK } from "@/lib/quiz/draw";
import { FLASHCARDS_STEP, explanationStepKey } from "@/lib/learn/steps";
import { getLessonNotes } from "@/lib/supabase/notes";
import { getStepsDone, getTopicFacts } from "@/lib/supabase/progress";

import { finishExplanation, tickSection } from "./actions";
import { BackLink } from "@/components/ui/BackLink";

type Props = PageProps<"/learn/[subject]/[topic]">;

async function entryFor(params: Props["params"]) {
  const { subject, topic } = await params;
  const entry = getTopicEntry(topic);
  return entry && entry.subject.id === subject ? entry : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = await entryFor(params);
  return { title: entry ? `${entry.topic.title} · Papatya` : "Papatya" };
}

export default async function TopicPage({ params }: Props) {
  const entry = await entryFor(params);
  if (!entry) notFound();
  const { subject, section, chapter } = entry;
  const topic = await loadTopic(entry.topic.id);
  const chapterNumber = section.chapters.indexOf(chapter) + 1;
  const subjectHref = `/learn/${subject.id}`;

  const back = <BackLink href={subjectHref}>{subject.title}</BackLink>;
  const eyebrow = (
    <p className="text-accent-strong text-sm font-semibold">
      {section.title} · Chapter {chapterNumber} · Topic {entry.topic.number}
    </p>
  );

  if (!topic) {
    return (
      <>
        {back}
        <div className="flex flex-col gap-1">
          {eyebrow}
          <PageHeader title={entry.topic.title} />
        </div>
        <section className="rounded-card bg-accent-soft flex flex-col gap-2 p-6">
          <p className="text-accent-strong text-sm font-semibold">
            Being written
          </p>
          <p>
            This topic&apos;s explanation, flashcards and quiz are on their way.
            Everything earlier in the list is ready for you.
          </p>
        </section>
      </>
    );
  }

  const [facts, steps, notes, savage] = await Promise.all([
    getTopicFacts(),
    getStepsDone(topic.id),
    getLessonNotes(topic.id),
    getSavageMode(),
  ]);
  // Savage mode (PLAN 3.12): Ask Papatya calls the learner a new nickname
  // from the lines file on every visit.
  const nickname = savage ? pickNickname(savageLines, Math.random) : undefined;
  const topicFacts = facts.get(topic.id);
  const read = topicFacts?.explanationRead ?? false;
  const sections = topic.explanation.sections;
  const sectionsDone = sections.filter(
    (_, i) => read || steps.has(explanationStepKey(i + 1)),
  ).length;
  const fraction = topicFraction(topicFacts, topic.hasCalculations);
  const next = nextTopic(topic.id);
  const spokenParts = sections.map((part) =>
    spokenPart(part.heading, part.body),
  );
  const spokenLesson = [
    ...spokenParts,
    "Key points.",
    spokenMarkdown(topic.explanation.keyPoints.map((p) => `- ${p}`).join("\n")),
  ].join(" ");

  return (
    <>
      {back}
      <div className="flex flex-col gap-1">
        {eyebrow}
        <PageHeader title={topic.title} />
        {topic.review.status === "draft" ? (
          <p className="bg-warn-soft text-warn w-fit rounded-full px-3 py-1 text-xs font-bold">
            Draft: still being checked
          </p>
        ) : null}
      </div>

      {fraction === 1 ? (
        <section className="rounded-card bg-success-soft flex items-center gap-4 p-6">
          <TopicCelebration topicId={topic.id} />
          <span className="shrink-0 scale-150">
            <TopicCheck fraction={1} complete />
          </span>
          <div>
            <h2 className="text-success text-lg font-bold">Topic complete!</h2>
            <p>Its checkbox is filled. On to the next one whenever you like.</p>
          </div>
        </section>
      ) : null}

      <section
        aria-labelledby="steps-title"
        className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6"
      >
        <div className="flex flex-col gap-2">
          <h2 id="steps-title" className="font-bold">
            Your steps
          </h2>
          <ProgressBar fraction={fraction} label={`${topic.title} progress`} />
        </div>
        <ol className="flex flex-col gap-1">
          <Step
            done={read}
            fraction={sectionsDone / sections.length}
            title="Read the explanation"
            detail={`${sectionsDone} of ${sections.length} parts`}
            href="#explanation"
          />
          <Step
            done={steps.has(FLASHCARDS_STEP)}
            title="Flashcards"
            detail={`${topic.flashcards.length} cards to flip through`}
            href={`/learn/${subject.id}/${topic.id}/flashcards`}
          />
          {topic.hasCalculations ? (
            <Step
              done={topicFacts?.exercisesDone ?? false}
              title="Practice exercises"
              detail={`${topic.exercises.length} calculations, with hints`}
              href={`/learn/${subject.id}/${topic.id}/exercises`}
            />
          ) : null}
          <Step
            done={topicFacts?.quizPassed ?? false}
            title="Topic quiz"
            detail={`Pass with ${Math.round(PASS_MARK * 100)}% or more`}
            href={`/learn/${subject.id}/${topic.id}/quiz`}
          />
        </ol>
      </section>

      <div id="explanation" className="flex scroll-mt-6 flex-col gap-4">
        <ListenButton
          text={spokenLesson}
          label="Listen to the whole lesson"
          what="the whole lesson"
        />
        {notes && notes.length === 0 ? (
          <p className="text-muted text-sm">
            Tip: select words in the lesson to highlight them or add a note.
          </p>
        ) : null}
        {sections.map((part, i) => {
          const done = read || steps.has(explanationStepKey(i + 1));
          return (
            <section
              key={part.heading}
              aria-labelledby={`part-${i + 1}`}
              className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6"
            >
              <h2
                id={`part-${i + 1}`}
                className="font-serif text-2xl font-semibold"
              >
                {part.heading}
              </h2>
              <ListenButton
                text={spokenParts[i]}
                what={`the part ${part.heading}`}
              />
              {notes ? (
                <PartNotes
                  topicId={topic.id}
                  part={i + 1}
                  notes={notes.filter((n) => n.part === i + 1)}
                >
                  <Markdown source={part.body} />
                </PartNotes>
              ) : (
                <Markdown source={part.body} />
              )}
              {part.figure ? <Figure figure={part.figure} /> : null}
              {done ? (
                <p className="text-success flex min-h-11 items-center gap-2 font-semibold">
                  <TopicCheck fraction={1} complete />
                  Got it
                </p>
              ) : (
                <form action={tickSection}>
                  <input type="hidden" name="topic" value={topic.id} />
                  <input type="hidden" name="section" value={i + 1} />
                  <button
                    type="submit"
                    className="border-border text-accent-strong flex min-h-11 items-center gap-2 rounded-full border px-5 font-semibold"
                  >
                    <TopicCheck fraction={0} complete={false} />
                    Got it
                  </button>
                </form>
              )}
            </section>
          );
        })}

        <section
          aria-labelledby="key-points"
          className="rounded-card bg-accent-soft flex flex-col gap-3 p-6"
        >
          <h2 id="key-points" className="font-serif text-2xl font-semibold">
            Key points
          </h2>
          <ul className="marker:text-accent-strong flex list-disc flex-col gap-1.5 pl-6">
            {topic.explanation.keyPoints.map((point) => (
              <li key={point} className="pl-1">
                {point}
              </li>
            ))}
          </ul>
        </section>

        <AskPapatya
          topicId={topic.id}
          topicTitle={topic.title}
          nickname={nickname}
        />

        {read ? (
          <p className="rounded-card bg-success-soft text-success flex items-center gap-3 p-6 font-bold">
            <TopicCheck fraction={1} complete />
            Explanation done. Nice work!
          </p>
        ) : (
          <form action={finishExplanation}>
            <input type="hidden" name="topic" value={topic.id} />
            <button
              type="submit"
              className="bg-accent text-accent-contrast min-h-12 w-full rounded-full px-6 text-lg font-bold transition-transform active:scale-95"
            >
              I&apos;ve read this
            </button>
          </form>
        )}

        {next && hasTopicFile(next.topic.id) ? (
          <Link
            href={`/learn/${next.subject.id}/${next.topic.id}`}
            className="text-accent-strong flex min-h-11 items-center justify-center rounded-full px-5 font-semibold"
          >
            Next topic: {next.topic.title} →
          </Link>
        ) : null}
      </div>
    </>
  );
}

function Step({
  title,
  detail,
  done = false,
  fraction = 0,
  href,
}: {
  title: string;
  detail: string;
  done?: boolean;
  fraction?: number;
  href?: string;
}) {
  const body = (
    <>
      <TopicCheck fraction={fraction} complete={done} />
      <span className="flex flex-col">
        <span className={`font-semibold ${href ? "" : "text-muted"}`}>
          {title}
        </span>
        <span className="text-muted text-sm">{done ? "Done" : detail}</span>
      </span>
    </>
  );
  return (
    <li>
      {href ? (
        <Link
          href={href}
          className="hover:bg-surface-sunken -mx-2 flex min-h-12 items-center gap-3 rounded-2xl px-2"
        >
          {body}
        </Link>
      ) : (
        <div className="flex min-h-12 items-center gap-3">{body}</div>
      )}
    </li>
  );
}
