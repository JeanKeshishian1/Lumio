"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FigurePart } from "@/lib/content/figure-labels";
import { buzz } from "@/lib/feel/haptics";
import { diagramRounds, type DiagramRound } from "@/lib/learn/diagram-quiz";

/** Where a part's label sits, in % of the drawing. */
type Box = { left: number; top: number; width: number; height: number };

type Mode =
  | { kind: "look" }
  | { kind: "hide"; shown: ReadonlySet<number> }
  | {
      kind: "quiz";
      rounds: DiagramRound[];
      at: number;
      picked: number | null;
      score: number;
    };

/** Extra room around a label's text, in SVG units, so it is easier to tap. */
const PAD = 5;

/**
 * A lesson picture the learner can practise on (docs/PLAN.md 3.12): hide the
 * labels and tap each one to check, or take a five-question quiz naming the
 * marked part. The drawing is our own committed SVG (checked by
 * content:check), inlined so it keeps the theme's colors.
 */
export function InteractiveFigure({
  svg,
  parts,
  alt,
  caption,
}: {
  svg: string;
  parts: FigurePart[];
  alt: string;
  caption?: string;
}) {
  const artRef = useRef<HTMLDivElement>(null);
  const [boxes, setBoxes] = useState<Box[] | null>(null);
  const [mode, setMode] = useState<Mode>({ kind: "look" });

  // Measure each label once: the SVG scales with its box, so % stays right.
  useLayoutEffect(() => {
    const el = artRef.current?.querySelector("svg");
    if (!el) return;
    const view = el.viewBox.baseVal;
    if (!view || !view.width || !view.height) return;
    const texts = el.querySelectorAll("text");
    setBoxes(
      parts.map((part) => {
        let x1 = Infinity;
        let y1 = Infinity;
        let x2 = -Infinity;
        let y2 = -Infinity;
        for (const i of part.texts) {
          const b = texts[i]?.getBBox();
          if (!b) continue;
          x1 = Math.min(x1, b.x);
          y1 = Math.min(y1, b.y);
          x2 = Math.max(x2, b.x + b.width);
          y2 = Math.max(y2, b.y + b.height);
        }
        return {
          left: ((x1 - PAD - view.x) / view.width) * 100,
          top: ((y1 - PAD - view.y) / view.height) * 100,
          width: ((x2 - x1 + PAD * 2) / view.width) * 100,
          height: ((y2 - y1 + PAD * 2) / view.height) * 100,
        };
      }),
    );
  }, [parts]);

  const round = mode.kind === "quiz" ? mode.rounds[mode.at] : undefined;
  const finished = mode.kind === "quiz" && !round;

  /** Whether a part's own text is hidden in the drawing right now. */
  function hidden(part: number): boolean {
    if (mode.kind === "hide") return !mode.shown.has(part);
    if (mode.kind === "quiz" && round) {
      return part !== round.target || mode.picked === null;
    }
    return false;
  }

  // Hide label text in the inlined SVG. React doesn't manage those nodes.
  useEffect(() => {
    const texts = artRef.current?.querySelectorAll("svg text");
    if (!texts) return;
    parts.forEach((part, p) => {
      for (const i of part.texts) {
        texts[i]?.classList.toggle("fig-hidden", hidden(p));
      }
    });
  });

  function startQuiz() {
    setMode({
      kind: "quiz",
      rounds: diagramRounds(parts.length, Math.random),
      at: 0,
      picked: null,
      score: 0,
    });
  }

  function pick(choice: number) {
    if (mode.kind !== "quiz" || !round || mode.picked !== null) return;
    const right = choice === round.target;
    buzz(right ? "correct" : "wrong");
    setMode({ ...mode, picked: choice, score: mode.score + (right ? 1 : 0) });
  }

  return (
    <figure className="flex flex-col gap-3">
      <div className="figure-art border-border mx-auto w-full max-w-md rounded-2xl border p-2">
        <div className="relative">
          <div
            ref={artRef}
            role="img"
            aria-label={alt}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
          {boxes && mode.kind !== "look"
            ? parts.map((part, p) => {
                const box = boxes[p];
                const isTarget = round?.target === p;
                if (mode.kind === "hide") {
                  if (mode.shown.has(p)) return null;
                  return (
                    <button
                      key={part.label}
                      type="button"
                      aria-label={`Hidden label ${p + 1}: show it`}
                      onClick={() => {
                        buzz("tap");
                        setMode({
                          kind: "hide",
                          shown: new Set(mode.shown).add(p),
                        });
                      }}
                      className="fig-chip"
                      style={position(box)}
                    >
                      ?
                    </button>
                  );
                }
                if (!round || mode.picked !== null) return null;
                return (
                  <span
                    key={part.label}
                    aria-hidden
                    className={isTarget ? "fig-chip fig-target" : "fig-chip"}
                    style={position(box)}
                  >
                    {isTarget ? "?" : ""}
                  </span>
                );
              })
            : null}
        </div>
      </div>
      {caption ? (
        <figcaption className="text-muted text-center text-sm">
          {caption}
        </figcaption>
      ) : null}

      {mode.kind === "quiz" && round ? (
        <QuizPanel
          parts={parts}
          round={round}
          at={mode.at}
          total={mode.rounds.length}
          picked={mode.picked}
          onPick={pick}
          onNext={() => setMode({ ...mode, at: mode.at + 1, picked: null })}
        />
      ) : null}

      {finished ? (
        <p role="status" className="text-center font-semibold">
          {mode.score} of {mode.rounds.length} named
          {mode.score === mode.rounds.length ? ". Perfect!" : "."}
        </p>
      ) : null}

      <div className="flex flex-wrap justify-center gap-2">
        {mode.kind === "look" ? (
          <>
            <ModeButton
              onClick={() => setMode({ kind: "hide", shown: new Set() })}
            >
              Hide labels
            </ModeButton>
            <ModeButton onClick={startQuiz}>Quiz me</ModeButton>
          </>
        ) : null}
        {mode.kind === "hide" ? (
          <>
            <ModeButton onClick={() => setMode({ kind: "look" })}>
              Show all labels
            </ModeButton>
            <ModeButton onClick={startQuiz}>Quiz me</ModeButton>
          </>
        ) : null}
        {mode.kind === "quiz" ? (
          <>
            {finished ? (
              <ModeButton onClick={startQuiz}>Again</ModeButton>
            ) : null}
            <ModeButton onClick={() => setMode({ kind: "look" })}>
              {finished ? "Done" : "Stop quiz"}
            </ModeButton>
          </>
        ) : null}
      </div>
    </figure>
  );
}

function position(box: Box): React.CSSProperties {
  return {
    left: `${box.left}%`,
    top: `${box.top}%`,
    width: `${box.width}%`,
    height: `${box.height}%`,
  };
}

function ModeButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="border-border text-accent-strong min-h-11 rounded-full border px-5 text-sm font-semibold transition-transform active:scale-95"
    >
      {children}
    </button>
  );
}

function QuizPanel({
  parts,
  round,
  at,
  total,
  picked,
  onPick,
  onNext,
}: {
  parts: FigurePart[];
  round: DiagramRound;
  at: number;
  total: number;
  picked: number | null;
  onPick: (choice: number) => void;
  onNext: () => void;
}) {
  const right = picked === round.target;
  return (
    <div className="rounded-card bg-surface shadow-card question-enter mx-auto flex w-full max-w-md flex-col gap-3 p-4">
      <p className="text-muted flex justify-between text-sm font-semibold">
        <span>What is the marked part?</span>
        <span>
          {at + 1} / {total}
        </span>
      </p>
      <div className="grid grid-cols-2 gap-2">
        {round.choices.map((c) => {
          const state =
            picked === null
              ? ""
              : c === round.target
                ? "border-success text-success answer-right"
                : c === picked
                  ? "border-danger text-danger answer-wrong"
                  : "opacity-60";
          return (
            <button
              key={c}
              type="button"
              disabled={picked !== null}
              onClick={() => onPick(c)}
              className={`border-border min-h-11 rounded-2xl border px-3 py-2 text-sm font-semibold ${state}`}
            >
              {parts[c].label}
            </button>
          );
        })}
      </div>
      {picked !== null ? (
        <div className="flex items-center justify-between gap-3">
          <p
            role="status"
            className={`font-bold ${right ? "text-success" : "text-danger"}`}
          >
            {right ? "Right!" : `Answer: ${parts[round.target].label}`}
          </p>
          <button
            type="button"
            onClick={onNext}
            autoFocus
            className="bg-accent text-accent-contrast min-h-11 rounded-full px-5 font-bold transition-transform active:scale-95"
          >
            {at + 1 < total ? "Next" : "See score"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
