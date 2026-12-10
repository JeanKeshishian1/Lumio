import { describe, expect, it } from "vitest";

import {
  isMysteryScope,
  mysteryBonusDays,
  mysteryScope,
  pickMystery,
} from "./mystery";

describe("mysteryScope", () => {
  it("names the learner's day", () => {
    expect(mysteryScope("2026-12-10")).toBe("mystery.20261210");
    expect(isMysteryScope("mystery.20261210")).toBe(true);
    expect(isMysteryScope("bio.botany.t01.q01")).toBe(false);
  });
});

describe("pickMystery", () => {
  const ids = Array.from(
    { length: 40 },
    (_, i) => `bio.botany.t${String(i + 1).padStart(2, "0")}.q01`,
  );

  it("is undefined with nothing learned", () => {
    expect(pickMystery([], "2026-12-10")).toBeUndefined();
  });

  it("stays the same all day, whatever the order", () => {
    const a = pickMystery(ids, "2026-12-10");
    expect(pickMystery([...ids].reverse(), "2026-12-10")).toBe(a);
    expect(ids).toContain(a);
  });

  it("changes from day to day", () => {
    const days = ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13"];
    const picks = new Set(days.map((d) => pickMystery(ids, d)));
    expect(picks.size).toBeGreaterThan(1);
  });
});

describe("mysteryBonusDays", () => {
  it("counts days whose first answer was right", () => {
    expect(
      mysteryBonusDays([
        {
          scopeId: "mystery.20261210",
          passed: true,
          finishedAt: "2026-12-10T08:00:00Z",
        },
        {
          // A second go the same day doesn't change anything.
          scopeId: "mystery.20261210",
          passed: false,
          finishedAt: "2026-12-10T09:00:00Z",
        },
        {
          scopeId: "mystery.20261211",
          passed: false,
          finishedAt: "2026-12-11T08:00:00Z",
        },
        {
          // Right only on the second try: no bonus.
          scopeId: "mystery.20261211",
          passed: true,
          finishedAt: "2026-12-11T09:00:00Z",
        },
        {
          scopeId: "bio.botany.t01.q01",
          passed: true,
          finishedAt: "2026-12-11T09:00:00Z",
        },
      ]),
    ).toBe(1);
  });
});
