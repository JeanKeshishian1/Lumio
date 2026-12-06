import { describe, expect, it } from "vitest";

import { explanationStepKeys, isSectionNumber } from "./steps";

describe("explanation steps", () => {
  it("numbers sections from 1", () => {
    expect(explanationStepKeys(3)).toEqual([
      "explanation.1",
      "explanation.2",
      "explanation.3",
    ]);
  });

  it.each([
    [1, true],
    [6, true],
    [0, false],
    [7, false],
    [1.5, false],
    [Number.NaN, false],
  ])("section %s of 6 is valid: %s", (section, valid) => {
    expect(isSectionNumber(section, 6)).toBe(valid);
  });
});
