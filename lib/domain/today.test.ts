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
  const day = {
    hour: 12,
    todayCounted: false,
    yesterday: undefined,
    streak: 0,
  } as const;
  it("glows once today counts, whatever yesterday was", () => {
    expect(
      mascotMood({ ...day, todayCounted: true, yesterday: "frozen" }),
    ).toBe("glowing");
  });
  it("wears a blanket after a freeze, else sleeps", () => {
    expect(mascotMood({ ...day, yesterday: "frozen" })).toBe("blanket");
    expect(mascotMood({ ...day, yesterday: "active", streak: 4 })).toBe(
      "sleepy",
    );
    expect(mascotMood(day)).toBe("sleepy");
  });
  it("falls asleep from the learner's midnight until 5", () => {
    expect(mascotMood({ ...day, hour: 0, todayCounted: true })).toBe("asleep");
    expect(mascotMood({ ...day, hour: 4, perfectQuizToday: true })).toBe(
      "asleep",
    );
    expect(mascotMood({ ...day, hour: 5 })).toBe("sleepy");
  });
  it("wears sunglasses after a perfect quiz today", () => {
    expect(
      mascotMood({ ...day, todayCounted: true, perfectQuizToday: true }),
    ).toBe("cool");
  });
  it("wilts in the evening when a streak is in danger", () => {
    expect(mascotMood({ ...day, hour: 17, streak: 3 })).toBe("sleepy");
    expect(mascotMood({ ...day, hour: 18, streak: 3 })).toBe("wilting");
    expect(mascotMood({ ...day, hour: 23, streak: 0 })).toBe("sleepy");
    expect(
      mascotMood({ ...day, hour: 21, streak: 3, todayCounted: true }),
    ).toBe("glowing");
  });
  it("wilts any time savage mode asks", () => {
    expect(mascotMood({ ...day, savageWilting: true })).toBe("wilting");
  });
});

describe("daysUntil", () => {
  it("counts calendar days, across DST and years", () => {
    expect(daysUntil("2026-12-07", "2027-07-24")).toBe(229);
    expect(daysUntil("2027-03-27", "2027-03-29")).toBe(2);
    expect(daysUntil("2027-07-25", "2027-07-24")).toBe(-1);
  });
});
