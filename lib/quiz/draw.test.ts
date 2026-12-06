import { describe, expect, it } from "vitest";

import type { Question } from "@/lib/content";

import {
  drawQuiz,
  isPass,
  scrambled,
  score,
  seededRandom,
  shuffle,
} from "./draw";

const question = (n: number, extra: Partial<Question> = {}): Question =>
  ({
    id: `bio.botany.t01.q${String(n).padStart(2, "0")}`,
    prompt: "Q",
    explanation: "E",
    difficulty: 1,
    tags: [],
    type: "true_false",
    answer: true,
    ...extra,
  }) as Question;

describe("drawQuiz", () => {
  const bank = Array.from({ length: 12 }, (_, i) => question(i + 1));

  it("draws the asked number, in bank order, the same way for a seed", () => {
    const a = drawQuiz(bank, 8, seededRandom(42));
    const b = drawQuiz(bank, 8, seededRandom(42));
    expect(a).toHaveLength(8);
    expect(a).toEqual(b);
    const positions = a.map((q) => bank.indexOf(q));
    expect(positions).toEqual([...positions].sort((x, y) => x - y));
  });

  it("skips retired and not-yet-playable questions", () => {
    const mixed = [
      question(1, { retired: true }),
      question(2, {
        type: "diagram_label",
        figure: "f",
        parts: [],
      } as Partial<Question>),
      question(3),
    ];
    expect(drawQuiz(mixed, 8, seededRandom(1)).map((q) => q.id)).toEqual([
      "bio.botany.t01.q03",
    ]);
  });
});

describe("shuffling", () => {
  it("keeps every item", () => {
    expect(shuffle([1, 2, 3, 4], seededRandom(7)).sort()).toEqual([1, 2, 3, 4]);
  });

  it("never hands out an ordering that is already solved", () => {
    for (let seed = 0; seed < 50; seed += 1) {
      const order = scrambled(3, seededRandom(seed));
      expect(order).not.toEqual([0, 1, 2]);
      expect([...order].sort()).toEqual([0, 1, 2]);
    }
  });
});

describe("score", () => {
  it("passes at 70%", () => {
    expect(score([true, true, false])).toBeCloseTo(2 / 3);
    expect(isPass(score([true, true, false]))).toBe(false);
    expect(isPass(0.7)).toBe(true);
    expect(score([])).toBe(0);
  });
});
