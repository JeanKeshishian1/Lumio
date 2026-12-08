import { describe, expect, it } from "vitest";
import { savageLines } from "@/content/savage-lines";
import { SHAME_TRIGGERS } from "@/lib/domain/shame";
import { fillLine, pickLine, type SavageLines } from "./lines";

const fixed = (value: number) => () => value;

const lines: SavageLines = {
  ...savageLines,
  nicknames: ["esh", "poz"],
  insideJokes: ["joke"],
};

describe("fillLine", () => {
  it("fills nicknames and numbers", () => {
    expect(
      fillLine(
        "Hi {name}, {days} days",
        ["esh", "poz"],
        { days: 4 },
        fixed(0.9),
      ),
    ).toBe("Hi poz, 4 days");
  });

  it("falls back to esh without nicknames", () => {
    expect(fillLine("Hi {name}", [], {}, fixed(0))).toBe("Hi esh");
  });
});

describe("pickLine", () => {
  it("skips lines whose numbers are missing", () => {
    const group = ["Your {days}-day streak", "Plain line"];
    for (const r of [0, 0.5, 0.99]) {
      expect(pickLine(lines, group, fixed(r), { days: 0 })).toBe("Plain line");
    }
    expect(pickLine(lines, group, fixed(0), { days: 5 })).toBe(
      "Your 5-day streak",
    );
  });

  it("mixes in inside jokes when asked", () => {
    expect(pickLine(lines, ["a"], fixed(0.99), {}, true)).toBe("joke");
    expect(pickLine(lines, ["a"], fixed(0.99))).toBe("a");
  });

  it("says nothing for an empty group", () => {
    expect(
      pickLine({ ...lines, insideJokes: [] }, [], fixed(0)),
    ).toBeUndefined();
  });
});

describe("the lines file", () => {
  it("has lines in every group", () => {
    for (const [group, value] of Object.entries(savageLines)) {
      if (group === "insideJokes") continue;
      expect(value.length, group).toBeGreaterThan(0);
    }
  });

  it("uses only known placeholders", () => {
    const all = Object.values(savageLines)
      .flat()
      .flatMap((v) => (typeof v === "string" ? [v] : [v.title, v.text]));
    for (const line of all) {
      for (const [p] of line.matchAll(/\{[^}]*\}/g)) {
        expect(["{name}", "{days}", "{freezes}"], line).toContain(p);
      }
    }
  });

  it("names only real achievement triggers", () => {
    for (const a of savageLines.achievements) {
      expect(SHAME_TRIGGERS).toContain(a.when);
    }
  });
});

describe("pickNickname", () => {
  it("picks from the list, or nothing when it's empty", async () => {
    const { pickNickname } = await import("./lines");
    expect(pickNickname(lines, () => 0.99)).toBe("poz");
    expect(pickNickname({ ...lines, nicknames: [] }, () => 0)).toBeUndefined();
  });
});
