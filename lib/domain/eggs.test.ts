import { describe, expect, it } from "vitest";

import {
  CHEAT_CODE,
  DAISY_DAY_MS,
  TAP_GAP_MS,
  countTap,
  daisiesOn,
  daisyUntil,
  isAprilFools,
  isCheatCode,
  upsideDown,
} from "./eggs";

describe("isCheatCode", () => {
  it("ignores case and spaces", () => {
    expect(isCheatCode(CHEAT_CODE)).toBe(true);
    expect(isCheatCode(` ${CHEAT_CODE.toUpperCase()} `)).toBe(true);
    expect(
      isCheatCode(`${CHEAT_CODE.slice(0, 3)} ${CHEAT_CODE.slice(3)}`),
    ).toBe(true);
    expect(isCheatCode("TsantsRatsa")).toBe(true);
    expect(isCheatCode("mitochondria")).toBe(false);
    expect(isCheatCode("")).toBe(false);
  });
});

describe("daisy day", () => {
  const now = Date.parse("2026-12-10T20:00:00Z");
  it("lasts a day from the moment the code is typed", () => {
    const until = daisyUntil(now);
    expect(until - now).toBe(DAISY_DAY_MS);
    expect(daisiesOn(until, now + DAISY_DAY_MS - 1)).toBe(true);
    expect(daisiesOn(until, now + DAISY_DAY_MS)).toBe(false);
    expect(daisiesOn(undefined, now)).toBe(false);
  });
});

describe("countTap", () => {
  it("counts quick taps and starts again after a pause", () => {
    expect(countTap(undefined, 0)).toBe(1);
    expect(countTap({ count: 9, at: 1000 }, 1000 + TAP_GAP_MS)).toBe(10);
    expect(countTap({ count: 9, at: 1000 }, 1001 + TAP_GAP_MS)).toBe(1);
  });
});

describe("April 1 flip", () => {
  const oslo = "Europe/Oslo";
  it("knows April Fools' Day", () => {
    expect(isAprilFools("2027-04-01")).toBe(true);
    expect(isAprilFools("2027-03-31")).toBe(false);
    expect(isAprilFools("2027-01-04")).toBe(false);
  });
  it("follows the learner's midnight, not UTC", () => {
    // 22:30 UTC on 31 March is 00:30 on 1 April in Oslo (summer time).
    expect(upsideDown(new Date("2027-03-31T22:30:00Z"), oslo, null)).toBe(true);
    expect(upsideDown(new Date("2027-03-31T21:30:00Z"), oslo, null)).toBe(
      false,
    );
    expect(upsideDown(new Date("2027-04-01T22:30:00Z"), oslo, null)).toBe(
      false,
    );
  });
  it("stays flipped back for the day once the learner asks", () => {
    const now = new Date("2027-04-01T10:00:00Z");
    expect(upsideDown(now, oslo, "2027-04-01")).toBe(false);
    expect(upsideDown(now, oslo, "2026-04-01")).toBe(true);
  });
});
