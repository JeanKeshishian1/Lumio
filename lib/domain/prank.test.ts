import { describe, expect, it } from "vitest";

import { PRANK_GAP_MS, parseLastPrank, shouldPrank } from "./prank";

const now = Date.parse("2026-12-10T18:00:00Z");
const lucky = () => 0.01;
const unlucky = () => 0.99;

describe("shouldPrank", () => {
  it("only pranks great quizzes", () => {
    expect(shouldPrank(0.89, now, undefined, lucky)).toBe(false);
    expect(shouldPrank(0.9, now, undefined, lucky)).toBe(true);
    expect(shouldPrank(1, now, undefined, lucky)).toBe(true);
  });
  it("is rare: a roll of the dice", () => {
    expect(shouldPrank(1, now, undefined, unlucky)).toBe(false);
  });
  it("waits three days between pranks", () => {
    expect(shouldPrank(1, now, now - PRANK_GAP_MS + 1, lucky)).toBe(false);
    expect(shouldPrank(1, now, now - PRANK_GAP_MS, lucky)).toBe(true);
  });
});

describe("parseLastPrank", () => {
  it("reads a saved time and ignores junk", () => {
    expect(parseLastPrank(String(now))).toBe(now);
    expect(parseLastPrank(null)).toBeUndefined();
    expect(parseLastPrank("soon")).toBeUndefined();
  });
});
