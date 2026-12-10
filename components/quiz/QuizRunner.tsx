"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { Markdown } from "@/components/content/Markdown";
import { BurstOfConfetti } from "@/components/fun/BurstOfConfetti";
import { Mascot } from "@/components/fun/Mascot";
import { Boss } from "@/components/fun/Boss";
import { BossBattle } from "@/components/fun/BossBattle";
import { TopicCelebration } from "@/components/fun/TopicCelebration";
import { usePrank } from "@/components/fun/usePrank";
import { useSavage } from "@/components/savage/useSavage";
import { savageLines } from "@/content/savage-lines";
import { buzz, correctRun, praiseFor } from "@/lib/feel/haptics";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { bossFor, bossHealth } from "@/lib/domain/boss";
import { timeLeftMs } from "@/lib/domain/exams";
import { PASS_MARK, isPass, seededRandom } from "@/lib/quiz/draw";
import { grade, type Given, type Grade } from "@/lib/quiz/grade";
import { pickLine, textSeed } from "@/lib/savage/lines";
import type { SubmittedAnswer } from "@/lib/quiz/given";

import { QuestionInput, isAnswerReady } from "./QuestionInput";
import type { QuizItem } from "./types";

export type QuizOutcome = {
  score: number;
  passed: boolean;
  completed: boolean;
  /** A page that reports on this go, linked from the result. */
  reportHref?: string;
};

/**
 * Runs a quiz one question at a time: answer, Check, and the explanation
 * shows right away (PLAN 3.2), then Next. At the end the answers go to
 * `onSubmit`, which grades them again on the server and saves them.
 *
 * With `timeLimitMinutes` it's a timed exam: a clock counts down, and when
 * it runs out the answers so far are sent and the rest count as wrong.
 *
 * With `bossId` (a section or subject ID) it's a boss battle (PLAN 3.14):
 * the boss's health drops with every right answer.
 */
export function QuizRunner({
  items,
  onSubmit,
  backHref,
  topicId,
  backLabel = "Back to the topic",
  passTitle = "Quiz passed!",
  timeLimitMinutes,
  bossId,
  oneTry,
}: {
  items: QuizItem[];
  /** Gets the answers, when the quiz started and how many it asked. */
  onSubmit: (
    answers: SubmittedAnswer[],
    startedAt: string,
    asked: number,
  ) => Promise<QuizOutcome>;
  backHref: string;
  /** The topic, when this is a topic quiz: celebrates completing it. */
  topicId?: string;
  backLabel?: string;
  passTitle?: string;
  timeLimitMinutes?: number;
  bossId?: string;
  /** A one-go quiz: no new set at the end, and this line on a miss. */
  oneTry?: string;
}) {
  const router = useRouter();
  const savage = useSavage();
  const startedAt = useRef(new Date().toISOString());
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState<Given | undefined>();
  const [checked, setChecked] = useState<Grade | undefined>();
  const [answers, setAnswers] = useState<
    (SubmittedAnswer & { correct: boolean })[]
  >([]);
  const [outcome, setOutcome] = useState<QuizOutcome | "failed">();
  const [saving, startSaving] = useTransition();
  const [msLeft, setMsLeft] = useState<number | undefined>();
  const [timeUp, setTimeUp] = useState(false);
  const answersRef = useRef(answers);
  const boss = bossId ? bossFor(bossId) : undefined;

  const submit = (all: (SubmittedAnswer & { correct: boolean })[]) => {
    startSaving(async () => {
      try {
        setOutcome(
          await onSubmit(
            all.map(({ questionId, given }) => ({ questionId, given })),
            startedAt.current,
            items.length,
          ),
        );
      } catch {
        setOutcome("failed");
      }
    });
  };
  const submitRef = useRef(submit);
  // The timer reads these, so it always sends the latest answers.
  useEffect(() => {
    answersRef.current = answers;
    submitRef.current = submit;
  });

  const finished = answers.length === items.length || timeUp;
  const right = answers.filter((a) => a.correct).length;
  // Unanswered questions count as wrong.
  const fraction = right / items.length;
  // Now and then a great result shows 0% first (PLAN 3.13).
  const [prank, resetPrank] = usePrank(finished, fraction);

  useEffect(() => {
    if (!timeLimitMinutes || finished) return;
    const tick = () => {
      const left = timeLeftMs(
        Date.parse(startedAt.current),
        Date.now(),
        timeLimitMinutes,
      );
      setMsLeft(left);
      if (left === 0) {
        clearInterval(timer);
        setTimeUp(true);
        submitRef.current(answersRef.current);
      }
    };
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [timeLimitMinutes, finished]);

  const item = items[index];

  if (finished) {
    const passed = isPass(fraction);
    const fake = prank === "fake";
    // Sunglasses for a perfect score (PLAN 3.7); the prank brings its own.
    const mood = fake
      ? "wilting"
      : prank === "reveal"
        ? "party"
        : fraction === 1
          ? "cool"
          : undefined;
    return (
      <section className="rounded-card bg-surface shadow-card flex flex-col items-center gap-4 p-8 text-center">
        {topicId && !fake && outcome !== "failed" && outcome?.completed ? (
          <TopicCelebration topicId={topicId} />
        ) : null}
        {prank === "reveal" ? <BurstOfConfetti /> : null}
        {mood ? <Mascot mood={mood} size={88} /> : null}
        {boss ? (
          <BossResult boss={boss} right={right} asked={items.length} />
        ) : null}
        <p className="font-serif text-6xl font-semibold">
          {fake ? 0 : Math.round(fraction * 100)}%
        </p>
        <h2 className="text-xl font-bold">
          {fake
            ? "Oh no."
            : prank === "reveal"
              ? "Just kidding!"
              : passed
                ? passTitle
                : "Almost there"}
        </h2>
        <p className="text-muted">
          {fake ? (
            `0 of ${items.length} right. Papatya can't even look.`
          ) : (
            <>
              {timeUp ? "Time's up! " : ""}
              {right} of {items.length} right
              {prank === "reveal" ? ", obviously" : ""}.{" "}
              {passed
                ? outcome !== "failed" && outcome?.completed
                  ? "That was the last step: this topic is complete."
                  : "Lovely work."
                : (oneTry ??
                  `You need ${Math.round(PASS_MARK * 100)}% to pass. Read the explanations, then have another go.`)}
            </>
          )}
        </p>
        <p role="status" className="text-muted text-sm">
          {saving
            ? "Saving…"
            : outcome === "failed"
              ? "Couldn't save this quiz. Check your connection and try again."
              : ""}
        </p>
        <div className="flex w-full flex-col gap-2">
          {outcome !== "failed" && outcome?.reportHref ? (
            <Link
              href={outcome.reportHref}
              className="bg-accent text-accent-contrast flex min-h-11 items-center justify-center rounded-full px-6 font-bold"
            >
              See your report
            </Link>
          ) : null}
          {oneTry === undefined ? (
            <button
              type="button"
              onClick={() => {
                // A fresh page draws a new set of questions.
                router.refresh();
                setAnswers([]);
                setIndex(0);
                setDraft(undefined);
                setChecked(undefined);
                setOutcome(undefined);
                setTimeUp(false);
                setMsLeft(undefined);
                resetPrank();
                startedAt.current = new Date().toISOString();
              }}
              className="border-border text-accent-strong min-h-11 rounded-full border px-6 font-semibold"
            >
              Try another set
            </button>
          ) : null}
          <Link
            href={backHref}
            className="bg-accent text-accent-contrast flex min-h-11 items-center justify-center rounded-full px-6 font-bold"
          >
            {backLabel}
          </Link>
        </div>
      </section>
    );
  }

  const given: Given | undefined =
    draft ??
    (item.question.type === "ordering"
      ? { type: "ordering", value: item.order ?? [] }
      : undefined);

  const check = () => {
    if (!given) return;
    const result = grade(item.question, given);
    buzz(result.correct ? "correct" : "wrong");
    setChecked(result);
  };

  const next = () => {
    if (!given || !checked) return;
    const all = [
      ...answers,
      { questionId: item.question.id, given, correct: checked.correct },
    ];
    setAnswers(all);
    setDraft(undefined);
    setChecked(undefined);
    if (all.length < items.length) {
      setIndex(index + 1);
      return;
    }
    submit(all);
  };

  const { question } = item;
  // Savage mode (PLAN 3.12): a roast under a wrong answer, the same one
  // for the same question and place, so it doesn't flicker.
  const roast =
    savage && checked && !checked.correct
      ? pickLine(
          savageLines,
          savageLines.wrongAnswer,
          seededRandom(textSeed(`${question.id}:${index}`)),
        )
      : undefined;
  const run = checked?.correct
    ? correctRun([...answers, { correct: true }])
    : 0;
  // Explanations of the options the learner got wrong (PLAN 3.2: every
  // wrong option is explained).
  const optionNotes =
    !checked || checked.correct
      ? []
      : question.type === "single" && given?.type === "single"
        ? [question.options[given.value]].filter(Boolean)
        : question.type === "multiple" && given?.type === "multiple"
          ? question.options.filter(
              (_, i) => given.value.includes(i) !== question.answer.includes(i),
            )
          : [];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-muted flex justify-between text-sm font-semibold">
          <span>
            Question {index + 1} of {items.length}
          </span>
          {timeLimitMinutes ? (
            <span role="timer" aria-label="Time left" className="tabular-nums">
              {formatClock(msLeft ?? timeLimitMinutes * 60_000)}
            </span>
          ) : null}
        </p>
        <ProgressBar fraction={index / items.length} label="Quiz progress" />
      </div>

      {boss ? (
        <BossBattle
          boss={boss}
          right={
            answers.filter((a) => a.correct).length + (checked?.correct ? 1 : 0)
          }
          answered={answers.length + (checked ? 1 : 0)}
          asked={items.length}
          last={checked ? (checked.correct ? "right" : "wrong") : undefined}
        />
      ) : null}

      <section
        key={question.id}
        className="rounded-card bg-surface shadow-card question-enter flex flex-col gap-5 p-6"
      >
        <div className="text-lg font-semibold">
          <Markdown source={question.prompt} />
        </div>

        <QuestionInput
          key={question.id}
          item={item}
          draft={given}
          onDraft={setDraft}
          locked={checked !== undefined}
          parts={checked?.parts}
        />

        <div role="status" aria-live="polite">
          {checked ? (
            <div
              className={`flex flex-col gap-2 rounded-2xl p-4 ${
                checked.correct
                  ? "bg-success-soft answer-right"
                  : "bg-danger-soft answer-wrong"
              }`}
            >
              <p
                className={`flex items-center gap-2 font-bold ${checked.correct ? "text-success" : "text-danger"}`}
              >
                <AnswerMark correct={checked.correct} />
                {checked.correct ? praiseFor(index) : "Not quite."}
                {checked.correct && run >= 3 ? (
                  <span className="bg-surface text-success ml-auto rounded-full px-3 py-0.5 text-sm">
                    {run} in a row
                  </span>
                ) : null}
              </p>
              {!checked.correct && roast ? (
                <p className="text-danger font-semibold">{roast}</p>
              ) : null}
              {optionNotes.map((option) => (
                <div key={option.text} className="text-sm">
                  <p className="font-bold">{option.text}</p>
                  <Markdown source={option.explanation} />
                </div>
              ))}
              <Markdown source={question.explanation} />
            </div>
          ) : null}
        </div>

        {checked ? (
          <button
            type="button"
            onClick={next}
            className="bg-accent text-accent-contrast min-h-12 rounded-full px-6 font-bold transition-transform active:scale-95"
          >
            {index === items.length - 1 ? "See my score" : "Next question"}
          </button>
        ) : (
          <button
            type="button"
            onClick={check}
            disabled={!isAnswerReady(item, given)}
            className="bg-accent text-accent-contrast min-h-12 rounded-full px-6 font-bold transition-transform active:scale-95 disabled:opacity-50"
          >
            Check
          </button>
        )}
      </section>
    </div>
  );
}

/** The boss at the end of a battle: knocked out, or still standing. */
function BossResult({
  boss,
  right,
  asked,
}: {
  boss: NonNullable<ReturnType<typeof bossFor>>;
  right: number;
  asked: number;
}) {
  const { defeated, hp } = bossHealth(right, asked, asked);
  return (
    <div className="flex flex-col items-center gap-1">
      <Boss
        look={boss.look}
        tint={boss.tint}
        mood={defeated ? "defeated" : "taunt"}
        size={112}
        label={`${boss.name}, ${defeated ? "defeated" : "still standing"}`}
      />
      <p className="font-bold">
        {defeated
          ? `${boss.name} is defeated!`
          : `${boss.name} survived with ${hp} HP.`}
      </p>
      <p className="text-muted text-sm italic">
        “{defeated ? boss.defeat : "Come back when you've studied, challenger."}
        ”
      </p>
    </div>
  );
}

/** A check that draws itself for a right answer, a soft cross otherwise. */
function AnswerMark({ correct }: { correct: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <circle cx="12" cy="12" r="10" strokeWidth="2" />
      {correct ? (
        <path className="check-draw" d="M7.5 12.5l3 3 6-6.5" />
      ) : (
        <path d="M9 9l6 6M15 9l-6 6" />
      )}
    </svg>
  );
}

/** 61_000 ms reads "1:01". */
function formatClock(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
