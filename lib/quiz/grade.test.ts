import { describe, expect, it } from "vitest";

import type { Question } from "@/lib/content";

import {
  grade,
  isPlayable,
  normalizeText,
  type PlayableQuestion,
} from "./grade";

const base = {
  id: "chem.general.t01.q01",
  prompt: "Q",
  explanation: "E",
  difficulty: 1 as const,
  tags: [],
};
const option = (text: string) => ({ text, explanation: "x" });

const q = <T extends PlayableQuestion>(question: T) => question;

describe("grade", () => {
  it("grades single and multiple choice", () => {
    const single = q({
      ...base,
      type: "single",
      options: [option("a"), option("b")],
      answer: 1,
    });
    expect(grade(single, { type: "single", value: 1 }).correct).toBe(true);
    expect(grade(single, { type: "single", value: 0 }).correct).toBe(false);

    const multiple = q({
      ...base,
      type: "multiple",
      options: [option("a"), option("b"), option("c")],
      answer: [0, 2],
    });
    expect(grade(multiple, { type: "multiple", value: [2, 0] }).correct).toBe(
      true,
    );
    expect(grade(multiple, { type: "multiple", value: [0] }).correct).toBe(
      false,
    );
    expect(
      grade(multiple, { type: "multiple", value: [0, 1, 2] }).correct,
    ).toBe(false);
  });

  it("grades true/false", () => {
    const tf = q({ ...base, type: "true_false", answer: false });
    expect(grade(tf, { type: "true_false", value: false }).correct).toBe(true);
    expect(grade(tf, { type: "true_false", value: true }).correct).toBe(false);
  });

  it("grades matching and ordering part by part", () => {
    const pairs = [
      { left: "a", right: "1" },
      { left: "b", right: "2" },
      { left: "c", right: "3" },
    ];
    const matching = q({ ...base, type: "matching", pairs });
    expect(grade(matching, { type: "matching", value: [0, 1, 2] })).toEqual({
      correct: true,
      parts: [true, true, true],
    });
    expect(grade(matching, { type: "matching", value: [0, 2, 1] })).toEqual({
      correct: false,
      parts: [true, false, false],
    });

    const ordering = q({ ...base, type: "ordering", items: ["x", "y", "z"] });
    expect(
      grade(ordering, { type: "ordering", value: [0, 1, 2] }).correct,
    ).toBe(true);
    expect(
      grade(ordering, { type: "ordering", value: [1, 0, 2] }).parts,
    ).toEqual([false, false, true]);
  });

  it("grades fill-in-the-blank forgivingly", () => {
    const fill = q({
      ...base,
      prompt: "Water is ___",
      type: "fill_blank",
      answer: ["H₂O", "dihydrogen monoxide"],
    });
    for (const typed of ["H2O", " h₂o. ", "Dihydrogen  monoxide"]) {
      expect(grade(fill, { type: "fill_blank", value: typed }).correct).toBe(
        true,
      );
    }
    expect(grade(fill, { type: "fill_blank", value: "HO" }).correct).toBe(
      false,
    );
  });

  it("grades numeric and multi-step answers with their tolerance", () => {
    const numeric = q({
      ...base,
      type: "numeric",
      answer: -3,
      unit: "",
      tolerance: 0,
      check: "-3",
    });
    expect(grade(numeric, { type: "numeric", value: "−3" }).correct).toBe(true);
    expect(grade(numeric, { type: "numeric", value: "3" }).correct).toBe(false);
    expect(grade(numeric, { type: "numeric", value: "" }).correct).toBe(false);

    const step = { prompt: "s", unit: "g", check: "x" };
    const multi = q({
      ...base,
      type: "multi_step",
      steps: [
        { ...step, answer: 2, tolerance: 0.01 },
        { ...step, answer: 44.8, tolerance: 0.1 },
      ],
    });
    expect(
      grade(multi, { type: "multi_step", value: ["2", "44,8"] }).correct,
    ).toBe(true);
    expect(
      grade(multi, { type: "multi_step", value: ["2", "40"] }).parts,
    ).toEqual([true, false]);
  });

  it("marks a given of the wrong shape as wrong", () => {
    const tf = q({ ...base, type: "true_false", answer: true });
    expect(grade(tf, { type: "single", value: 0 }).correct).toBe(false);
  });
});

describe("isPlayable", () => {
  it("leaves diagram labeling out until figures exist", () => {
    const diagram: Question = {
      ...base,
      type: "diagram_label",
      figure: "eye",
      parts: [
        { region: "a", label: "lens" },
        { region: "b", label: "retina" },
      ],
    };
    expect(isPlayable(diagram)).toBe(false);
  });
});

describe("normalizeText", () => {
  it("folds case, spaces, a final full stop and subscripts", () => {
    expect(normalizeText("  CO₂  gas. ")).toBe("co2 gas");
  });
});
