import { describe, expect, it } from "vitest";

import { cleanQuote, findQuote, highlightRanges } from "./highlight";

describe("cleanQuote", () => {
  it("squashes white space and trims", () => {
    expect(cleanQuote("  the  cell\nmembrane ")).toBe("the cell membrane");
  });

  it("refuses tiny or huge selections", () => {
    expect(cleanQuote(" a ")).toBeUndefined();
    expect(cleanQuote("x".repeat(601))).toBeUndefined();
  });
});

describe("findQuote", () => {
  const text = "The cell\n membrane is  thin. The cell wall is not.";

  it("finds words across line breaks and double spaces", () => {
    const range = findQuote(text, "cell membrane is thin");
    expect(range).toBeDefined();
    expect(text.slice(range!.start, range!.end)).toBe(
      "cell\n membrane is  thin",
    );
  });

  it("finds the first place the words appear", () => {
    expect(findQuote(text, "The cell")).toEqual({ start: 0, end: 8 });
  });

  it("returns undefined when the words are gone", () => {
    expect(findQuote(text, "nucleus")).toBeUndefined();
    expect(findQuote(text, "   ")).toBeUndefined();
  });
});

describe("highlightRanges", () => {
  it("sorts and merges overlapping highlights", () => {
    const text = "alpha beta gamma delta";
    expect(
      highlightRanges(text, ["gamma delta", "alpha", "beta gamma"]),
    ).toEqual([
      { start: 0, end: 5 },
      { start: 6, end: 22 },
    ]);
  });

  it("skips quotes that no longer match", () => {
    expect(highlightRanges("abc def", ["xyz"])).toEqual([]);
  });
});
