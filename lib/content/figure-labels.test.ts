import { describe, expect, it } from "vitest";

import { figureParts, findLabel, svgTexts } from "./figure-labels";

const SVG = `<svg viewBox="0 0 100 100">
  <text class="small" x="10" y="10">Cornea</text>
  <text class="small" x="90" y="20" text-anchor="end">Yellow</text>
  <text class="small" x="50" y="25" text-anchor="middle">Blind spot</text>
  <text class="small" x="90" y="34" text-anchor="end">spot</text>
  <text class="small" x="10" y="60">Micro-</text>
  <text class="small" x="10" y="74">nucleus</text>
  <text x="10" y="90">A &amp; B</text>
</svg>`;

describe("svgTexts", () => {
  it("reads every text element in order, with its position", () => {
    const texts = svgTexts(SVG);
    expect(texts.map((t) => t.text)).toEqual([
      "Cornea",
      "Yellow",
      "Blind spot",
      "spot",
      "Micro-",
      "nucleus",
      "A & B",
    ]);
    expect(texts[1]).toMatchObject({ x: 90, y: 20, anchor: "end" });
  });
});

describe("findLabel", () => {
  const texts = svgTexts(SVG);

  it("finds a one-line label", () => {
    expect(findLabel(texts, "Cornea")).toEqual([0]);
    expect(findLabel(texts, "Blind spot")).toEqual([2]);
  });

  it("follows a label onto the line below it", () => {
    expect(findLabel(texts, "Yellow spot")).toEqual([1, 3]);
  });

  it("joins a word broken with a hyphen", () => {
    expect(findLabel(texts, "Micronucleus")).toEqual([4, 5]);
  });

  it("returns undefined for labels not in the drawing", () => {
    expect(findLabel(texts, "Lens")).toBeUndefined();
    expect(findLabel(texts, "Cornea spot")).toBeUndefined();
  });

  it("decodes entities", () => {
    expect(findLabel(texts, "A & B")).toEqual([6]);
  });
});

describe("figureParts", () => {
  it("keeps the labels it finds", () => {
    expect(figureParts(SVG, ["Cornea", "Lens", "Yellow spot"])).toEqual([
      { label: "Cornea", texts: [0] },
      { label: "Yellow spot", texts: [1, 3] },
    ]);
  });
});
