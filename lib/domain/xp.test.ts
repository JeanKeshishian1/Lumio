import { describe, expect, it } from "vitest";

import { levelFor, totalXp, xpForLevel } from "./xp";

describe("totalXp", () => {
  it("adds up each kind of work", () => {
    expect(
      totalXp({
        sectionsRead: 4,
        correctAnswers: 7,
        topicsCompleted: 1,
        chapterQuizzesPassed: 1,
        sectionExamsPassed: 0,
        reviewsCleared: 2,
        pomodoros: 1,
      }),
    ).toBe(20 + 70 + 20 + 50 + 10 + 15);
  });

  it("adds the mystery question bonus", () => {
    expect(
      totalXp({
        sectionsRead: 0,
        correctAnswers: 1,
        topicsCompleted: 0,
        chapterQuizzesPassed: 0,
        sectionExamsPassed: 0,
        reviewsCleared: 0,
        pomodoros: 0,
        mysteryBonuses: 2,
      }),
    ).toBe(10 + 50);
  });
});

describe("levels", () => {
  it("follows round(100 × n^1.5)", () => {
    expect([1, 2, 3, 4, 5].map(xpForLevel)).toEqual([0, 100, 283, 520, 800]);
  });

  it("finds the level and the way through it", () => {
    expect(levelFor(0)).toEqual({ level: 1, into: 0, span: 100 });
    expect(levelFor(99).level).toBe(1);
    expect(levelFor(100)).toEqual({ level: 2, into: 0, span: 183 });
    expect(levelFor(600)).toEqual({ level: 4, into: 80, span: 280 });
  });
});
