import { describe, expect, it } from "vitest";

import { daysUntil, greeting, mascotMood } from "./today";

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

describe("mascotMood", () => {
  it("glows once today counts, whatever yesterday was", () => {
    expect(mascotMood(true, "frozen")).toBe("glowing");
  });
  it("wears a blanket after a freeze, else sleeps", () => {
    expect(mascotMood(false, "frozen")).toBe("blanket");
    expect(mascotMood(false, "active")).toBe("sleepy");
    expect(mascotMood(false, undefined)).toBe("sleepy");
  });
});

describe("daysUntil", () => {
  it("counts calendar days, across DST and years", () => {
    expect(daysUntil("2026-12-07", "2027-07-24")).toBe(229);
    expect(daysUntil("2027-03-27", "2027-03-29")).toBe(2);
    expect(daysUntil("2027-07-25", "2027-07-24")).toBe(-1);
  });
});
