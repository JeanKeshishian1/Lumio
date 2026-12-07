import { describe, expect, it } from "vitest";

import { startPomodoro } from "@/lib/domain/pomodoro";

import { parsePomodoro } from "./store";

describe("parsePomodoro", () => {
  it("reads back a saved timer", () => {
    const state = {
      ...startPomodoro(1000, 25, 5, "bio.botany.t01"),
      saved: false,
    };
    expect(parsePomodoro(JSON.stringify(state))).toEqual(state);
  });

  it("ignores missing or broken data", () => {
    expect(parsePomodoro(null)).toBeNull();
    expect(parsePomodoro("not json")).toBeNull();
    expect(parsePomodoro(JSON.stringify({ phase: "nap" }))).toBeNull();
    expect(
      parsePomodoro(
        JSON.stringify({ ...startPomodoro(1, 25, 5), pausedAt: "x" }),
      ),
    ).toBeNull();
  });
});
