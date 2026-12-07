import { describe, expect, it } from "vitest";

import { givenAnswer, rightAnswer } from "./describe";
import type { PlayableQuestion } from "./grade";

const base = { id: "chem.general.t01.q01", prompt: "Q", explanation: "E" };
const opt = (text: string) => ({ text, explanation: "x" });

describe("rightAnswer and givenAnswer", () => {
  it("names chosen options", () => {
    const q = {
      ...base,
      type: "single",
      options: [opt("A"), opt("B"), opt("C")],
      answer: 2,
    } as unknown as PlayableQuestion;
    expect(rightAnswer(q)).toEqual(["C"]);
    expect(givenAnswer(q, { type: "single", value: 0 })).toEqual(["A"]);
  });

  it("adds units to numbers and marks blanks", () => {
    const q = {
      ...base,
      type: "multi_step",
      steps: [
        { prompt: "a", answer: 2, unit: "mol", tolerance: 0, check: "2" },
        {
          prompt: "b",
          answer: 44.8,
          unit: "L",
          tolerance: 0.1,
          check: "2*22.4",
        },
      ],
    } as unknown as PlayableQuestion;
    expect(rightAnswer(q)).toEqual(["2 mol", "44.8 L"]);
    expect(givenAnswer(q, { type: "multi_step", value: ["3", ""] })).toEqual([
      "3 mol",
      "(left blank)",
    ]);
  });

  it("shows matches pair by pair", () => {
    const q = {
      ...base,
      type: "matching",
      pairs: [
        { left: "Na", right: "1" },
        { left: "Mg", right: "2" },
        { left: "Al", right: "3" },
      ],
    } as unknown as PlayableQuestion;
    expect(givenAnswer(q, { type: "matching", value: [1, 0, 2] })).toEqual([
      "Na → 2",
      "Mg → 1",
      "Al → 3",
    ]);
  });

  it("can't read a given of another type", () => {
    const q = {
      ...base,
      type: "true_false",
      answer: true,
    } as unknown as PlayableQuestion;
    expect(givenAnswer(q, { type: "single", value: 0 })).toBeUndefined();
    expect(givenAnswer(q, "nonsense")).toBeUndefined();
  });
});
