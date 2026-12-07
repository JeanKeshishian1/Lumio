import { describe, expect, it } from "vitest";

import { daysUntil, greeting, lumiMood } from "./today";

describe("greeting", () => {
  it("follows the learner's clock", () => {
    expect([2, 8, 13, 20].map(greeting)).toEqual([
      "Hello, night owl",
      "Good morning",
      "Good afternoon",
      "Good evening",
    ]);
  });
});

describe("lumiMood", () => {
  it("glows once today counts, whatever yesterday was", () => {
    expect(lumiMood(true, "frozen")).toBe("glowing");
  });
  it("wears a blanket after a freeze, else sleeps", () => {
    expect(lumiMood(false, "frozen")).toBe("blanket");
    expect(lumiMood(false, "active")).toBe("sleepy");
    expect(lumiMood(false, undefined)).toBe("sleepy");
  });
});

describe("daysUntil", () => {
  it("counts calendar days, across DST and years", () => {
    expect(daysUntil("2026-12-07", "2027-07-24")).toBe(229);
    expect(daysUntil("2027-03-27", "2027-03-29")).toBe(2);
    expect(daysUntil("2027-07-25", "2027-07-24")).toBe(-1);
  });
});
