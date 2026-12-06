"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition } from "react";

import { Markdown } from "@/components/content/Markdown";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Exercise } from "@/lib/content";
import {
  MAX_ATTEMPTS,
  checkAnswer,
  freshExercise,
  isExerciseDone,
  showHint,
  showSolution,
  type ExerciseState,
} from "@/lib/learn/exercise";

/**
 * A topic's practice exercises, one at a time: type a number, check it,
 * take a hint if stuck, and see the worked solution once it's solved or
 * after a few tries. Finishing the set calls `onFinish` once.
 */
export function ExerciseSet({
  exercises,
  onFinish,
  backHref,
}: {
  exercises: Exercise[];
  onFinish: () => Promise<void>;
  backHref: string;
}) {
  const [index, setIndex] = useState(0);
  const [states, setStates] = useState<ExerciseState[]>(() =>
    exercises.map(() => freshExercise),
  );
  const [saving, startSaving] = useTransition();
  const [saveFailed, setSaveFailed] = useState(false);
  const saved = useRef(false);
  const finished = index >= exercises.length;

  useEffect(() => {
    if (!finished || saved.current) return;
    saved.current = true;
    startSaving(async () => {
      try {
        await onFinish();
      } catch {
        setSaveFailed(true);
      }
    });
  }, [finished, onFinish]);

  if (finished) {
    const solved = states.filter((s) => s.status === "solved").length;
    return (
      <section className="rounded-card bg-surface shadow-card flex flex-col items-center gap-4 p-8 text-center">
        <p className="font-serif text-5xl font-semibold">
          {solved}/{exercises.length}
        </p>
        <h2 className="text-xl font-bold">solved</h2>
        <p className="text-muted">
          {solved === exercises.length
            ? "Every one. Your calculations are in great shape."
            : "Each worked solution you read makes the next one easier."}
        </p>
        <p role="status" className="text-muted text-sm">
          {saving ? "Saving…" : saveFailed ? "Couldn't save this set." : ""}
        </p>
        <Link
          href={backHref}
          className="bg-accent text-accent-contrast flex min-h-11 w-full items-center justify-center rounded-full px-6 font-bold"
        >
          Back to the topic
        </Link>
      </section>
    );
  }

  const update = (next: ExerciseState) =>
    setStates((all) => all.map((s, i) => (i === index ? next : s)));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-muted text-sm font-semibold">
          Exercise {index + 1} of {exercises.length}
        </p>
        <ProgressBar
          fraction={index / exercises.length}
          label="Exercises done"
        />
      </div>
      <ExerciseCard
        key={exercises[index].id}
        exercise={exercises[index]}
        state={states[index]}
        onChange={update}
        onNext={() => setIndex((i) => i + 1)}
        last={index === exercises.length - 1}
      />
    </div>
  );
}

function ExerciseCard({
  exercise,
  state,
  onChange,
  onNext,
  last,
}: {
  exercise: Exercise;
  state: ExerciseState;
  onChange: (state: ExerciseState) => void;
  onNext: () => void;
  last: boolean;
}) {
  const [input, setInput] = useState("");
  const inputId = useId();
  const feedbackId = useId();
  const done = isExerciseDone(state);

  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col gap-5 p-6">
      <div className="text-lg">
        <Markdown source={exercise.prompt} />
      </div>

      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          onChange(checkAnswer(state, input, exercise));
        }}
      >
        <label htmlFor={inputId} className="text-sm font-semibold">
          Your answer
        </label>
        <div className="flex items-center gap-3">
          <input
            id={inputId}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            inputMode="decimal"
            autoComplete="off"
            disabled={done}
            aria-describedby={feedbackId}
            className="border-border bg-bg min-h-12 w-full min-w-0 rounded-2xl border px-4 text-lg tabular-nums disabled:opacity-70"
          />
          {exercise.unit ? (
            <span className="text-muted shrink-0 font-semibold">
              {exercise.unit}
            </span>
          ) : null}
        </div>
        {!done ? (
          <button
            type="submit"
            disabled={!input.trim()}
            className="bg-accent text-accent-contrast min-h-12 rounded-full px-6 font-bold transition-transform active:scale-95 disabled:opacity-50"
          >
            Check
          </button>
        ) : null}
      </form>

      <div id={feedbackId} role="status" aria-live="polite">
        <Feedback state={state} />
      </div>

      {exercise.hints.slice(0, state.hintsShown).map((hint, i) => (
        <div key={i} className="bg-warn-soft rounded-2xl p-4">
          <p className="text-warn text-sm font-bold">Hint {i + 1}</p>
          <Markdown source={hint} />
        </div>
      ))}

      {!done ? (
        <div className="flex flex-wrap gap-2">
          {state.hintsShown < exercise.hints.length ? (
            <button
              type="button"
              onClick={() => onChange(showHint(state, exercise.hints.length))}
              className="border-border text-accent-strong min-h-11 rounded-full border px-5 font-semibold"
            >
              Show a hint
            </button>
          ) : null}
          {state.attempts > 0 ? (
            <button
              type="button"
              onClick={() => onChange(showSolution(state))}
              className="text-accent-strong min-h-11 rounded-full px-5 font-semibold"
            >
              Show the solution
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="bg-accent-soft rounded-2xl p-5">
            <p className="text-accent-strong mb-2 text-sm font-bold">
              Worked solution
            </p>
            <Markdown source={exercise.solution} />
          </div>
          <button
            type="button"
            onClick={onNext}
            className="bg-accent text-accent-contrast min-h-12 rounded-full px-6 font-bold transition-transform active:scale-95"
          >
            {last ? "Finish" : "Next exercise"}
          </button>
        </>
      )}
    </section>
  );
}

function Feedback({ state }: { state: ExerciseState }) {
  switch (state.last) {
    case "correct":
      return (
        <p className="bg-success-soft text-success rounded-2xl p-4 font-bold">
          Correct! Nicely done.
        </p>
      );
    case "wrong":
      return (
        <p className="bg-danger-soft text-danger rounded-2xl p-4 font-semibold">
          {state.status === "shown"
            ? "Not this time. Here's how it works."
            : `Not quite. ${MAX_ATTEMPTS - state.attempts} ${
                MAX_ATTEMPTS - state.attempts === 1 ? "try" : "tries"
              } left.`}
        </p>
      );
    case "unreadable":
      return (
        <p className="text-danger font-semibold">
          That doesn&apos;t look like a number. Try something like 2.5 or
          6.02×10^23.
        </p>
      );
    default:
      return null;
  }
}
