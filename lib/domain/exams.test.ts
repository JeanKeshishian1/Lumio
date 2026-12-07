import { describe, expect, it } from "vitest";

import {
  MOCK_EXAM_MIN_TOPICS,
  isMockExamOpen,
  isSectionExamUnlocked,
  timeLeftMs,
  timedScore,
} from "./exams";

describe("isSectionExamUnlocked", () => {
  it("needs every chapter complete", () => {
    expect(isSectionExamUnlocked([true, true])).toBe(true);
    expect(isSectionExamUnlocked([true, false])).toBe(false);
    expect(isSectionExamUnlocked([])).toBe(false);
  });
});

describe("isMockExamOpen", () => {
  it("opens after a few topic quizzes", () => {
    expect(isMockExamOpen(MOCK_EXAM_MIN_TOPICS - 1)).toBe(false);
    expect(isMockExamOpen(MOCK_EXAM_MIN_TOPICS)).toBe(true);
  });
});

describe("timedScore", () => {
  it("counts unanswered questions as wrong", () => {
    expect(timedScore(15, 20, 40, 40)).toBe(15 / 40);
  });
  it("never divides by fewer than were answered", () => {
    expect(timedScore(5, 10, 3, 40)).toBe(5 / 10);
  });
  it("caps what the browser claims was asked", () => {
    expect(timedScore(20, 20, 1000, 40)).toBe(20 / 40);
  });
  it("scores nothing answered as zero", () => {
    expect(timedScore(0, 0, 0, 40)).toBe(0);
  });
});

describe("timeLeftMs", () => {
  it("counts down and stops at zero", () => {
    const start = Date.parse("2026-12-07T10:00:00Z");
    expect(timeLeftMs(start, start + 59 * 60_000, 60)).toBe(60_000);
    expect(timeLeftMs(start, start + 61 * 60_000, 60)).toBe(0);
  });
});
