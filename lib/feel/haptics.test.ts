import { describe, expect, it } from "vitest";

import {
  HAPTIC_PATTERNS,
  correctRun,
  parseHapticsOn,
  praiseFor,
} from "./haptics";

describe("haptics", () => {
  it("is on unless turned off", () => {
    expect(parseHapticsOn(null)).toBe(true);
    expect(parseHapticsOn("on")).toBe(true);
    expect(parseHapticsOn("off")).toBe(false);
  });

  it("keeps every pattern short", () => {
    for (const pattern of Object.values(HAPTIC_PATTERNS)) {
      expect(pattern.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(200);
    }
  });
});

describe("praise and runs", () => {
  it("cycles through the praise words", () => {
    expect(praiseFor(0)).toBe("Correct!");
    expect(praiseFor(5)).toBe("Correct!");
    expect(praiseFor(-1)).toBe("Exactly right!");
  });

  it("counts correct answers in a row from the end", () => {
    expect(correctRun([])).toBe(0);
    expect(
      correctRun([{ correct: true }, { correct: false }, { correct: true }]),
    ).toBe(1);
    expect(correctRun([{ correct: true }, { correct: true }])).toBe(2);
    expect(correctRun([{ correct: true }, { correct: false }])).toBe(0);
  });
});
