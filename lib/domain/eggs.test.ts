import { describe, expect, it } from "vitest";

import {
  CHEAT_CODE,
  DAISY_DAY_MS,
  TAP_GAP_MS,
  countTap,
  daisiesOn,
  daisyUntil,
  isCheatCode,
} from "./eggs";

describe("isCheatCode", () => {
  it("ignores case and spaces", () => {
    expect(isCheatCode(CHEAT_CODE)).toBe(true);
    expect(isCheatCode(` ${CHEAT_CODE.toUpperCase()} `)).toBe(true);
    expect(
      isCheatCode(`${CHEAT_CODE.slice(0, 3)} ${CHEAT_CODE.slice(3)}`),
    ).toBe(true);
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
