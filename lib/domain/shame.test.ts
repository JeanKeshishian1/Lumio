import { describe, expect, it } from "vitest";
import { shameEarned, type ShameFacts } from "./shame";

const base: ShameFacts = {
  streakDays: ["active", "active"],
  quizzes: [{ passed: true, questionCount: 8, correctCount: 7, hour: 18 }],
  freezesLeft: 2,
  todayCounted: true,
  hourNow: 21,
  shownStreak: 3,
  longestStreak: 3,
};

describe("shameEarned", () => {
  it("earns nothing for a tidy learner", () => {
    expect([...shameEarned(base)]).toEqual([]);
  });

  it("notices missed days, freezes and a lost streak", () => {
    const earned = shameEarned({
      ...base,
      streakDays: [
        "active",
        "active",
        "active",
        "frozen",
        "missed",
        "missed",
        "missed",
      ],
      freezesLeft: 0,
      shownStreak: 0,
    });
    expect([...earned].sort()).toEqual(
      [
        "freeze-used",
        "freezes-gone",
        "missed-3",
        "missed-day",
        "streak-lost",
      ].sort(),
    );
  });

  it("notices failed, low-scoring and late quizzes", () => {
    const failed = {
      passed: false,
      questionCount: 10,
      correctCount: 5,
      hour: 15,
    };
    const earned = shameEarned({
      ...base,
      quizzes: [
        ...Array.from({ length: 5 }, () => failed),
        { passed: false, questionCount: 10, correctCount: 2, hour: 3 },
      ],
    });
    expect(earned).toEqual(
      new Set(["failed-quiz", "failed-5", "low-score", "late-night"]),
    );
  });

  it("doesn't call a short quiz a low score", () => {
    const earned = shameEarned({
      ...base,
      quizzes: [{ passed: false, questionCount: 1, correctCount: 0, hour: 12 }],
    });
    expect(earned.has("low-score")).toBe(false);
  });

  it("calls an empty evening idle, but not the afternoon", () => {
    expect(
      shameEarned({ ...base, todayCounted: false, hourNow: 20 }).has(
        "idle-tonight",
      ),
    ).toBe(true);
    expect(
      shameEarned({ ...base, todayCounted: false, hourNow: 19 }).has(
        "idle-tonight",
      ),
    ).toBe(false);
  });
});
