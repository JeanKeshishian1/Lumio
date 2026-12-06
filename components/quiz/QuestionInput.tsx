"use client";

import { useId } from "react";

import { Markdown } from "@/components/content/Markdown";
import { NumberField } from "@/components/ui/NumberField";
import type { Given } from "@/lib/quiz/grade";

import type { QuizItem } from "./types";

/**
 * The answer controls for one question. `draft` is what the learner has
 * entered so far (undefined before they touch it); `locked` freezes the
 * controls once the answer is checked, and `grade` colors the parts.
 */
export function QuestionInput({
  item,
  draft,
  onDraft,
  locked,
  parts,
}: {
  item: QuizItem;
  draft: Given | undefined;
  onDraft: (given: Given) => void;
  locked: boolean;
  parts?: boolean[];
}) {
  const { question } = item;
  const name = useId();

  switch (question.type) {
    case "single":
    case "true_false": {
      const options =
        question.type === "single"
          ? question.options.map((o, i) => ({ label: o.text, value: i }))
          : [
              { label: "True", value: true },
              { label: "False", value: false },
            ];
      const correct = question.answer;
      return (
        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">Choose one answer</legend>
          {options.map((option) => {
            const chosen = draft?.value === option.value;
            const tone = !locked
              ? chosen
                ? "border-accent-strong bg-accent-soft"
                : "border-border"
              : option.value === correct
                ? "border-success bg-success-soft"
                : chosen
                  ? "border-danger bg-danger-soft"
                  : "border-border opacity-70";
            return (
              <label
                key={String(option.value)}
                className={`has-focus-visible:outline-accent-strong flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-2 has-focus-visible:outline-2 ${tone}`}
              >
                <input
                  type="radio"
                  name={name}
                  checked={chosen}
                  disabled={locked}
                  onChange={() =>
                    onDraft(
                      question.type === "single"
                        ? { type: "single", value: option.value as number }
                        : {
                            type: "true_false",
                            value: option.value as boolean,
                          },
                    )
                  }
                  className="accent-accent-strong size-5 shrink-0"
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </fieldset>
      );
    }

    case "multiple": {
      const picked = new Set(
        draft?.type === "multiple" ? draft.value : ([] as number[]),
      );
      return (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-muted mb-1 text-sm font-semibold">
            Choose every correct answer
          </legend>
          {question.options.map((option, i) => {
            const right = question.answer.includes(i);
            const chosen = picked.has(i);
            const tone = !locked
              ? chosen
                ? "border-accent-strong bg-accent-soft"
                : "border-border"
              : right
                ? "border-success bg-success-soft"
                : chosen
                  ? "border-danger bg-danger-soft"
                  : "border-border opacity-70";
            return (
              <label
                key={i}
                className={`has-focus-visible:outline-accent-strong flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-2 has-focus-visible:outline-2 ${tone}`}
              >
                <input
                  type="checkbox"
                  checked={chosen}
                  disabled={locked}
                  onChange={() => {
                    const next = new Set(picked);
                    if (chosen) next.delete(i);
                    else next.add(i);
                    onDraft({
                      type: "multiple",
                      value: [...next].sort((a, b) => a - b),
                    });
                  }}
                  className="accent-accent-strong size-5 shrink-0"
                />
                <span>{option.text}</span>
              </label>
            );
          })}
        </fieldset>
      );
    }

    case "matching": {
      const order = item.order ?? question.pairs.map((_, i) => i);
      const value =
        draft?.type === "matching" ? draft.value : question.pairs.map(() => -1);
      return (
        <div className="flex flex-col gap-3">
          {question.pairs.map((pair, i) => (
            <label key={i} className="flex flex-col gap-1.5">
              <span className="font-semibold">
                {pair.left}
                {locked && parts ? <PartMark ok={parts[i]} /> : null}
              </span>
              <select
                value={value[i]}
                disabled={locked}
                onChange={(event) => {
                  const next = [...value];
                  next[i] = Number(event.target.value);
                  onDraft({ type: "matching", value: next });
                }}
                className="border-border bg-bg min-h-12 w-full rounded-2xl border px-3 disabled:opacity-80"
              >
                <option value={-1} disabled>
                  Choose…
                </option>
                {order.map((j) => (
                  <option key={j} value={j}>
                    {question.pairs[j].right}
                  </option>
                ))}
              </select>
              {locked && parts && !parts[i] ? (
                <span className="text-success text-sm font-semibold">
                  Answer: {pair.right}
                </span>
              ) : null}
            </label>
          ))}
        </div>
      );
    }

    case "ordering": {
      const value =
        draft?.type === "ordering"
          ? draft.value
          : (item.order ?? question.items.map((_, i) => i));
      const move = (from: number, to: number) => {
        const next = [...value];
        [next[from], next[to]] = [next[to], next[from]];
        onDraft({ type: "ordering", value: next });
      };
      return (
        <ol className="flex flex-col gap-2">
          {value.map((itemIndex, position) => (
            <li
              key={itemIndex}
              className={`flex min-h-12 items-center gap-2 rounded-2xl border-2 py-1 pr-1 pl-4 ${
                locked && parts
                  ? parts[position]
                    ? "border-success bg-success-soft"
                    : "border-danger bg-danger-soft"
                  : "border-border"
              }`}
            >
              <span className="text-muted w-5 font-bold tabular-nums">
                {position + 1}
              </span>
              <span className="flex-1">{question.items[itemIndex]}</span>
              {!locked ? (
                <>
                  <button
                    type="button"
                    onClick={() => move(position, position - 1)}
                    disabled={position === 0}
                    aria-label={`Move "${question.items[itemIndex]}" up`}
                    className="text-accent-strong size-11 rounded-full text-lg font-bold disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => move(position, position + 1)}
                    disabled={position === value.length - 1}
                    aria-label={`Move "${question.items[itemIndex]}" down`}
                    className="text-accent-strong size-11 rounded-full text-lg font-bold disabled:opacity-30"
                  >
                    ↓
                  </button>
                </>
              ) : null}
            </li>
          ))}
          {locked && parts && !parts.every(Boolean) ? (
            <li className="text-success text-sm font-semibold">
              Right order: {question.items.join(" → ")}
            </li>
          ) : null}
        </ol>
      );
    }

    case "fill_blank":
      return (
        <TextAnswer
          label="Fill in the blank"
          value={draft?.type === "fill_blank" ? draft.value : ""}
          onChange={(value) => onDraft({ type: "fill_blank", value })}
          locked={locked}
        />
      );

    case "numeric":
      return (
        <NumberAnswer
          label="Your answer"
          unit={question.unit}
          value={draft?.type === "numeric" ? draft.value : ""}
          onChange={(value) => onDraft({ type: "numeric", value })}
          locked={locked}
        />
      );

    case "multi_step": {
      const value =
        draft?.type === "multi_step"
          ? draft.value
          : question.steps.map(() => "");
      return (
        <ol className="flex flex-col gap-4">
          {question.steps.map((step, i) => (
            <li key={i} className="flex flex-col gap-2">
              <div className="font-semibold">
                <Markdown source={`${i + 1}. ${step.prompt}`} />
              </div>
              <NumberAnswer
                label={`Step ${i + 1} answer`}
                unit={step.unit}
                value={value[i] ?? ""}
                onChange={(typed) => {
                  const next = [...value];
                  next[i] = typed;
                  onDraft({ type: "multi_step", value: next });
                }}
                locked={locked}
              />
              {locked && parts ? (
                <p
                  className={`text-sm font-semibold ${parts[i] ? "text-success" : "text-danger"}`}
                >
                  {parts[i] ? "Right" : `Answer: ${step.answer} ${step.unit}`}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      );
    }
  }
}

function PartMark({ ok }: { ok: boolean }) {
  return (
    <span className={`ml-2 ${ok ? "text-success" : "text-danger"}`}>
      {ok ? "✓" : "✗"}
      <span className="sr-only">{ok ? " right" : " wrong"}</span>
    </span>
  );
}

function TextAnswer({
  label,
  value,
  onChange,
  locked,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  locked: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={locked}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        className="border-border bg-bg min-h-12 w-full rounded-2xl border px-4 text-lg disabled:opacity-80"
      />
    </div>
  );
}

function NumberAnswer({
  label,
  unit,
  value,
  onChange,
  locked,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
  locked: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <NumberField
        id={id}
        value={value}
        onChange={onChange}
        unit={unit}
        disabled={locked}
      />
    </div>
  );
}

/** Whether the learner has given enough to check the answer. */
export function isAnswerReady(
  item: QuizItem,
  draft: Given | undefined,
): boolean {
  if (!draft) return item.question.type === "ordering";
  switch (draft.type) {
    case "multiple":
      return draft.value.length > 0;
    case "matching":
      return draft.value.every((v) => v >= 0);
    case "fill_blank":
    case "numeric":
      return draft.value.trim() !== "";
    case "multi_step":
      return draft.value.every((v) => v.trim() !== "");
    default:
      return true;
  }
}
