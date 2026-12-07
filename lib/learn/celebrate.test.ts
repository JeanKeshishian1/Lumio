import { describe, expect, it } from "vitest";

import { parseSeen, whatsNew } from "./celebrate";

describe("whatsNew", () => {
  it("celebrates nothing on a new device", () => {
    expect(whatsNew(undefined, { level: 4, badges: ["first-topic"] })).toEqual({
      levelUp: undefined,
      badges: [],
    });
  });

  it("finds a level-up and new badges", () => {
    expect(
      whatsNew(
        { level: 2, badges: ["first-topic"] },
        { level: 3, badges: ["first-topic", "streak-3"] },
      ),
    ).toEqual({ levelUp: 3, badges: ["streak-3"] });
  });
});

describe("parseSeen", () => {
  it("reads what it wrote and rejects anything else", () => {
    expect(parseSeen('{"level":2,"badges":["a"]}')).toEqual({
      level: 2,
      badges: ["a"],
    });
    expect(parseSeen(null)).toBeUndefined();
    expect(parseSeen("{oops")).toBeUndefined();
    expect(parseSeen('{"level":"2","badges":[]}')).toBeUndefined();
  });
});
