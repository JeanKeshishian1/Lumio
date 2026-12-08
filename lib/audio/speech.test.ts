import { describe, expect, it } from "vitest";

import {
  chunkText,
  nextRate,
  parseRate,
  pickVoice,
  speakable,
  spokenMarkdown,
  spokenPart,
} from "./speech";

describe("speakable", () => {
  it("reads formulas, arrows and charges in words", () => {
    expect(speakable("2H₂ + O₂ → 2H₂O")).toBe("2H2 + O2 gives 2H2O");
    expect(speakable("Fe³⁺ and e⁻")).toBe("Fe 3 plus and e minus");
    expect(speakable("V_m at 0 °C")).toBe("V m at 0 degrees Celsius");
    expect(speakable("an α particle")).toBe("an alpha particle");
  });
});

describe("spokenMarkdown", () => {
  it("drops Markdown marks and ends each line with a stop", () => {
    expect(spokenMarkdown("A **tissue** is\n\n- one\n- two")).toBe(
      "A tissue is. one. two.",
    );
  });

  it("reads table rows as header and cell pairs", () => {
    const table = "| Part | Job |\n|---|---|\n| Lens | Focuses light |";
    expect(spokenMarkdown(table)).toBe("Lens, Job: Focuses light.");
  });

  it("puts the heading first", () => {
    expect(spokenPart("Epithelium", "Covers the body.")).toBe(
      "Epithelium. Covers the body.",
    );
  });
});

describe("chunkText", () => {
  it("keeps sentences together up to the limit", () => {
    expect(chunkText("One. Two. Three.", 10)).toEqual(["One. Two.", "Three."]);
  });

  it("splits a very long sentence at commas or spaces", () => {
    const long = `${"word ".repeat(30).trim()}, ${"more ".repeat(30).trim()}.`;
    const chunks = chunkText(long, 80);
    expect(chunks.every((c) => c.length <= 80)).toBe(true);
    expect(chunks.join(" ").replace(/\s+/g, " ")).toBe(long);
  });

  it("returns nothing for empty text", () => {
    expect(chunkText("")).toEqual([]);
  });
});

describe("rates", () => {
  it("cycles through the speeds", () => {
    expect(nextRate(1)).toBe(1.2);
    expect(nextRate(1.4)).toBe(0.8);
  });

  it("falls back to normal speed", () => {
    expect(parseRate(null)).toBe(1);
    expect(parseRate("7")).toBe(1);
    expect(parseRate("0.8")).toBe(0.8);
  });
});

describe("pickVoice", () => {
  const v = (lang: string, localService = true, isDefault = false) => ({
    lang,
    localService,
    default: isDefault,
  });

  it("prefers British or American voices on the device", () => {
    const voices = [
      v("nb-NO", true, true),
      v("en-AU"),
      v("en-GB", false),
      v("en-US"),
    ];
    expect(pickVoice(voices)).toBe(voices[3]);
  });

  it("returns undefined when there is no English voice", () => {
    expect(pickVoice([v("nb-NO")])).toBeUndefined();
  });
});
