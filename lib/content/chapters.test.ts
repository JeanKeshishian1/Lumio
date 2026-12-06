import { describe, expect, it } from "vitest";

import { chapterSizes } from "./chapters";

describe("chapterSizes", () => {
  it.each([
    [2, [2]],
    [3, [3]],
    [4, [4]],
    [5, [3, 2]],
    [6, [3, 3]],
    [7, [3, 4]],
    [13, [3, 3, 3, 4]],
    [14, [3, 3, 3, 3, 2]],
    [16, [3, 3, 3, 3, 4]],
  ])("splits %i topics into %j", (count, sizes) => {
    expect(chapterSizes(count)).toEqual(sizes);
  });

  it("always covers every topic with chapters of 2 to 4", () => {
    for (let count = 2; count <= 80; count++) {
      const sizes = chapterSizes(count);
      expect(sizes.reduce((a, b) => a + b, 0)).toBe(count);
      expect(sizes.every((size) => size >= 2 && size <= 4)).toBe(true);
    }
  });

  it("rejects sections that are too small", () => {
    expect(() => chapterSizes(1)).toThrow(RangeError);
    expect(() => chapterSizes(2.5)).toThrow(RangeError);
  });
});
