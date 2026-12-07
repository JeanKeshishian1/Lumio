import { describe, expect, it } from "vitest";

import { badges, hasComeback, type BadgeFacts } from "./badges";

const none: BadgeFacts = {
  topicsCompleted: 0,
  chapterQuizzesPassed: 0,
  sectionExamsPassed: 0,
  subjectsDone: 0,
  longestStreak: 0,
  perfectQuiz: false,
  mistakesMastered: 0,
  quizHours: [],
  streakDays: [],
};

const earned = (facts: Partial<BadgeFacts>) =>
  badges({ ...none, ...facts })
    .filter((b) => b.earned)
    .map((b) => b.id);

describe("badges", () => {
  it("starts with none earned", () => {
    expect(earned({})).toEqual([]);
  });

  it("earns streak badges up to the longest streak", () => {
    expect(earned({ longestStreak: 8 })).toEqual(["streak-3", "streak-7"]);
  });

  it("tells night owls from early birds", () => {
    expect(earned({ quizHours: [23] })).toEqual(["night-owl"]);
    expect(earned({ quizHours: [3] })).toEqual(["night-owl"]);
    expect(earned({ quizHours: [6] })).toEqual(["early-bird"]);
    expect(earned({ quizHours: [7, 12, 22] })).toEqual([]);
  });

  it("has unique IDs", () => {
    const ids = badges(none).map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("hasComeback", () => {
  it("needs 3 active days after a miss", () => {
    expect(hasComeback(["active", "active", "active"])).toBe(false);
    expect(hasComeback(["missed", "active", "active"])).toBe(false);
    expect(
      hasComeback(["missed", "active", "frozen", "active", "active"]),
    ).toBe(true);
    expect(
      hasComeback(["missed", "active", "missed", "active", "active"]),
    ).toBe(false);
  });
});
