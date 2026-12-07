import { describe, expect, it } from "vitest";

import {
  closeDays,
  freezesLeft,
  shownStreak,
  startStreak,
  type StreakState,
} from "./streak";

const days = (...list: string[]) => new Set(list);

describe("closeDays", () => {
  it("grows the streak on counted days", () => {
    const start = startStreak("2026-12-07");
    const { days: closed, state } = closeDays(
      start,
      "2026-12-10",
      days("2026-12-07", "2026-12-08", "2026-12-09"),
    );
    expect(closed.map((d) => d.status)).toEqual(["active", "active", "active"]);
    expect(state).toMatchObject({
      current: 3,
      longest: 3,
      lastClosed: "2026-12-09",
    });
  });

  it("uses two freezes a month, then resets", () => {
    const start = startStreak("2026-12-07");
    const { days: closed, state } = closeDays(
      start,
      "2026-12-12",
      days("2026-12-07"),
    );
    expect(closed.map((d) => d.status)).toEqual([
      "active",
      "frozen",
      "frozen",
      "missed",
      "missed",
    ]);
    expect(state).toMatchObject({ current: 0, longest: 1, freezesUsed: 2 });
  });

  it("keeps the streak through a frozen day", () => {
    const { state } = closeDays(
      startStreak("2026-12-07"),
      "2026-12-10",
      days("2026-12-07", "2026-12-09"),
    );
    expect(state.current).toBe(2);
  });

  it("gives fresh freezes in a new month, without rolling over", () => {
    const end: StreakState = {
      current: 5,
      longest: 5,
      lastClosed: "2026-12-30",
      freezeMonth: "2026-12",
      freezesUsed: 2,
    };
    const { days: closed, state } = closeDays(end, "2027-01-04", days());
    expect(closed.map((d) => d.status)).toEqual([
      "missed", // 31 Dec: December's freezes are used up.
      "frozen", // 1 Jan
      "frozen", // 2 Jan
      "missed", // 3 Jan
    ]);
    expect(state).toMatchObject({
      freezeMonth: "2027-01",
      freezesUsed: 2,
      current: 0,
    });
  });

  it("is idempotent: closing again changes nothing", () => {
    const first = closeDays(
      startStreak("2026-12-07"),
      "2026-12-09",
      days("2026-12-07"),
    );
    const again = closeDays(first.state, "2026-12-09", days("2026-12-07"));
    expect(again.days).toEqual([]);
    expect(again.state).toEqual(first.state);
  });

  it("never closes today", () => {
    const { days: closed } = closeDays(
      startStreak("2026-12-07"),
      "2026-12-07",
      days(),
    );
    expect(closed).toEqual([]);
  });
});

describe("freezesLeft and shownStreak", () => {
  const state: StreakState = {
    current: 4,
    longest: 9,
    lastClosed: "2026-12-20",
    freezeMonth: "2026-12",
    freezesUsed: 1,
  };

  it("counts freezes for this month only", () => {
    expect(freezesLeft(state, "2026-12-21")).toBe(1);
    expect(freezesLeft(state, "2027-01-01")).toBe(2);
  });

  it("adds today once something counted", () => {
    expect(shownStreak(state, false)).toBe(4);
    expect(shownStreak(state, true)).toBe(5);
  });
});
