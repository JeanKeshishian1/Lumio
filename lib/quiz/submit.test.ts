import { describe, expect, it } from "vitest";

import type { Question } from "@/lib/content";

import { gradeSubmission } from "./submit";

const tf = (n: number, extra: Partial<Question> = {}) =>
  ({
    id: `bio.botany.t01.q0${n}`,
    prompt: "Q",
    explanation: "E",
    difficulty: 1,
    tags: [],
    type: "true_false",
    answer: true,
    ...extra,
  }) as Question;

const bank = [tf(1), tf(2), tf(3), tf(4, { retired: true })];
const answer = (n: number, value: boolean) => ({
  questionId: `bio.botany.t01.q0${n}`,
  given: { type: "true_false", value },
});

describe("gradeSubmission", () => {
  it("grades on the server's own copy of the questions", () => {
    const result = gradeSubmission(bank, [
      answer(1, true),
      answer(2, true),
      answer(3, false),
    ]);
    expect(result.graded.map((a) => a.correct)).toEqual([true, true, false]);
    expect(result.score).toBeCloseTo(2 / 3);
    expect(result.passed).toBe(false);
  });

  it("refuses unknown, retired and repeated questions", () => {
    expect(() => gradeSubmission(bank, [answer(9, true)])).toThrow();
    expect(() => gradeSubmission(bank, [answer(4, true)])).toThrow();
    expect(() =>
      gradeSubmission(bank, [answer(1, true), answer(1, true)]),
    ).toThrow();
    expect(() => gradeSubmission(bank, "nope")).toThrow();
  });
});
