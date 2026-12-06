import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  isInSrgbGamut,
  oklchToSrgb,
  toCss,
  toHex,
} from "./color";

const white = { l: 1, c: 0, h: 0 };
const black = { l: 0, c: 0, h: 0 };

describe("oklchToSrgb", () => {
  it("maps white and black exactly", () => {
    expect(oklchToSrgb(white)).toEqual({ r: 255, g: 255, b: 255 });
    expect(oklchToSrgb(black)).toEqual({ r: 0, g: 0, b: 0 });
  });

  it("matches the reference value for pure sRGB red", () => {
    // #ff0000 is oklch(0.62796 0.25768 29.2339).
    expect(oklchToSrgb({ l: 0.62796, c: 0.25768, h: 29.2339 })).toEqual({
      r: 255,
      g: 0,
      b: 0,
    });
  });
});

describe("isInSrgbGamut", () => {
  it("accepts greys and rejects very saturated colors", () => {
    expect(isInSrgbGamut({ l: 0.5, c: 0, h: 0 })).toBe(true);
    expect(isInSrgbGamut({ l: 0.8, c: 0.3, h: 260 })).toBe(false);
  });
});

describe("contrastRatio", () => {
  it("is 21 for black on white and 1 for a color on itself", () => {
    expect(contrastRatio(black, white)).toBeCloseTo(21, 5);
    expect(contrastRatio(white, black)).toBeCloseTo(21, 5);
    expect(contrastRatio(white, white)).toBe(1);
  });
});

describe("toCss", () => {
  it("formats an oklch() string", () => {
    expect(toCss({ l: 0.8, c: 0.09, h: 290 })).toBe("oklch(0.8 0.09 290)");
  });
});

describe("toHex", () => {
  it("writes white, black and a pastel as six-digit hex", () => {
    expect(toHex({ l: 1, c: 0, h: 0 })).toBe("#ffffff");
    expect(toHex({ l: 0, c: 0, h: 0 })).toBe("#000000");
    expect(toHex({ l: 0.8, c: 0.09, h: 290 })).toBe("#bcb4f4");
  });
});
