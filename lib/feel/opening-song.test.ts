import { describe, expect, it } from "vitest";
import { OPENING_SONG_KEY, openingSongDue } from "./opening-song";

describe("openingSongDue", () => {
  it("plays once per visit", () => {
    expect(openingSongDue({ getItem: () => null })).toBe(true);
    expect(
      openingSongDue({
        getItem: (k) => (k === OPENING_SONG_KEY ? "played" : null),
      }),
    ).toBe(false);
  });

  it("still plays when storage can't be read", () => {
    expect(
      openingSongDue({
        getItem: () => {
          throw new Error("blocked");
        },
      }),
    ).toBe(true);
    expect(openingSongDue(undefined)).toBe(true);
  });
});

describe("isReopen", () => {
  it("counts a return after 30 minutes away as opening the app", async () => {
    const { isReopen, REOPEN_AFTER_MS } = await import("./opening-song");
    expect(isReopen(0, REOPEN_AFTER_MS)).toBe(true);
    expect(isReopen(0, REOPEN_AFTER_MS - 1)).toBe(false);
    expect(isReopen(undefined, REOPEN_AFTER_MS)).toBe(false);
  });
});
