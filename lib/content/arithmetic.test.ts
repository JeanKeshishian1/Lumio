import { describe, expect, it } from "vitest";

import { evaluate, withinTolerance } from "./arithmetic";

describe("evaluate", () => {
  it.each([
    ["0.5 * 22.4", 11.2],
    ["2 + 3 * 4", 14],
    ["(2 + 3) * 4", 20],
    ["10 / 4 / 5", 0.5],
    ["10 - 4 - 3", 3],
    ["2 ^ 3 ^ 2", 512],
    ["-2 ^ 2", -4],
    ["(2 * 1.008 + 16) * 3", 54.048],
    ["6.022e23 / 2", 3.011e23],
    [".5 + 1.5E1", 15.5],
    ["log10(1000)", 3],
    ["sqrt(16) + abs(-1)", 5],
    ["-log10(0.001)", 3],
  ])("%s = %d", (expression, value) => {
    expect(evaluate(expression)).toBeCloseTo(value, 9);
  });

  it.each([
    "",
    "2 +",
    "(1 + 2",
    "1 + 2)",
    "2 3",
    "alert(1)",
    "x * 2",
    "1; 2",
    "log10 2",
  ])("rejects %j", (expression) => {
    expect(() => evaluate(expression)).toThrow(SyntaxError);
  });
});

describe("withinTolerance", () => {
  it("accepts values inside the tolerance and float noise", () => {
    expect(withinTolerance(0.1 + 0.2, 0.3, 0)).toBe(true);
    expect(withinTolerance(11.24, 11.2, 0.05)).toBe(true);
    expect(withinTolerance(11.3, 11.2, 0.05)).toBe(false);
  });
});
