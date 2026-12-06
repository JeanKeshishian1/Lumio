import { describe, expect, it } from "vitest";

import { parseNumberInput, toggleSign } from "./number-input";

describe("parseNumberInput", () => {
  it.each([
    ["2", 2],
    ["2.5", 2.5],
    ["2,5", 2.5],
    [" 0.25 ", 0.25],
    [".5", 0.5],
    ["-3", -3],
    ["−3", -3],
    ["6 022", 6022],
    ["1.5e3", 1500],
    ["1,5E-2", 0.015],
    ["6.02×10^23", 6.02e23],
    ["6,02 x 10^23", 6.02e23],
    ["6.02*10^-23", 6.02e-23],
    ["6.02·1023", undefined],
  ])("reads %j as %s", (raw, value) => {
    const parsed = parseNumberInput(raw);
    if (value === undefined) expect(parsed).toBeUndefined();
    else
      expect(parsed).toBeCloseTo(
        value,
        10 - Math.round(Math.log10(Math.abs(value))),
      );
  });

  it.each(["", "abc", "1,234.5", "1.2.3", "2 mol", "--2", "1e"])(
    "refuses %j",
    (raw) => expect(parseNumberInput(raw)).toBeUndefined(),
  );
});

describe("toggleSign", () => {
  it("adds a minus sign the parser reads, and takes it away again", () => {
    expect(toggleSign("3")).toBe("−3");
    expect(parseNumberInput(toggleSign("3"))).toBe(-3);
    expect(toggleSign("−3")).toBe("3");
    expect(toggleSign("-2,5")).toBe("2,5");
    expect(toggleSign("")).toBe("−");
  });
});
