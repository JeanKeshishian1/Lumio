"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { Markdown } from "@/components/content/Markdown";
import { TopicCelebration } from "@/components/fun/TopicCelebration";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { timeLeftMs } from "@/lib/domain/exams";
import { PASS_MARK, isPass } from "@/lib/quiz/draw";
import { grade, type Given, type Grade } from "@/lib/quiz/grade";
import type { SubmittedAnswer } from "@/lib/quiz/given";

import { QuestionInput, isAnswerReady } from "./QuestionInput";
import type { QuizItem } from "./types";

export type QuizOutcome = {
  score: number;
  passed: boolean;
  completed: boolean;
};

/**
 * Runs a quiz one question at a time: answer, Check, and the explanation
 * shows right away (PLAN 3.2), then Next. At the end the answers go to
 * `onSubmit`, which grades them again on the server and saves them.
 *
 * With `timeLimitMinutes` it's a timed exam: a clock counts down, and when
 * it runs out the answers so far are sent and the rest count as wrong.
 */
export function QuizRunner({
  items,
  onSubmit,
  backHref,
  topicId,
  backLabel = "Back to the topic",
  passTitle = "Quiz passed!",
  timeLimitMinutes,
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
}) {
  const router = useRouter();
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
    const right = answers.filter((a) => a.correct).length;
    // Unanswered questions count as wrong.
    const fraction = right / items.length;
    const passed = isPass(fraction);
    return (
      <section className="rounded-card bg-surface shadow-card flex flex-col items-center gap-4 p-8 text-center">
        {topicId && outcome !== "failed" && outcome?.completed ? (
          <TopicCelebration topicId={topicId} />
        ) : null}
        <p className="font-serif text-6xl font-semibold">
          {Math.round(fraction * 100)}%
        </p>
        <h2 className="text-xl font-bold">
          {passed ? passTitle : "Almost there"}
        </h2>
        <p className="text-muted">
          {timeUp ? "Time's up! " : ""}
          {right} of {items.length} right.{" "}
          {passed
            ? outcome !== "failed" && outcome?.completed
              ? "That was the last step: this topic is complete."
              : "Lovely work."
            : `You need ${Math.round(PASS_MARK * 100)}% to pass. Read the explanations, then have another go.`}
        </p>
        <p role="status" className="text-muted text-sm">
          {saving
            ? "Saving…"
            : outcome === "failed"
              ? "Couldn't save this quiz. Check your connection and try again."
              : ""}
        </p>
        <div className="flex w-full flex-col gap-2">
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
              startedAt.current = new Date().toISOString();
            }}
            className="border-border text-accent-strong min-h-11 rounded-full border px-6 font-semibold"
          >
            Try another set
          </button>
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
    setChecked(grade(item.question, given));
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

      <section className="rounded-card bg-surface shadow-card flex flex-col gap-5 p-6">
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
                checked.correct ? "bg-success-soft" : "bg-danger-soft"
              }`}
            >
              <p
                className={`font-bold ${checked.correct ? "text-success" : "text-danger"}`}
              >
                {checked.correct ? "Correct!" : "Not quite."}
              </p>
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

/** 61_000 ms reads "1:01". */
function formatClock(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
