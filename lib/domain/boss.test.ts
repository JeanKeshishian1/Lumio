import { describe, expect, it } from "vitest";

import { getSubject } from "@/lib/content";
import { isPass } from "@/lib/quiz/draw";

import { BOSSES, bossFor, bossHealth, bossLine, bossMaxHp } from "./boss";

describe("bossMaxHp", () => {
  it("is the right answers needed to pass", () => {
    expect(bossMaxHp(25)).toBe(18);
    expect(bossMaxHp(40)).toBe(28);
    expect(bossMaxHp(10)).toBe(7);
    expect(bossMaxHp(1)).toBe(1);
  });

  it("matches the pass mark for every quiz size", () => {
    for (let asked = 1; asked <= 80; asked += 1) {
      const max = bossMaxHp(asked);
      expect(isPass(max / asked)).toBe(true);
      expect(isPass((max - 1) / asked)).toBe(false);
    }
  });
});

describe("bossHealth", () => {
  it("starts full", () => {
    expect(bossHealth(0, 0, 25)).toEqual({
      hp: 18,
      max: 18,
      fraction: 1,
      defeated: false,
      escaped: false,
    });
  });

  it("loses one point per right answer and is defeated on a pass", () => {
    expect(bossHealth(9, 12, 25).hp).toBe(9);
    expect(bossHealth(18, 20, 25).defeated).toBe(true);
    expect(bossHealth(22, 25, 25)).toMatchObject({ hp: 0, fraction: 0 });
  });

  it("escapes once too few questions are left", () => {
    // 10 right of 15, 10 left, 8 hits still needed: still beatable.
    expect(bossHealth(10, 15, 25).escaped).toBe(false);
    // 10 right of 18: 7 left, 8 needed.
    expect(bossHealth(10, 18, 25).escaped).toBe(true);
  });
});

describe("bosses", () => {
  it("has one for every section and a final boss for each subject", () => {
    for (const subjectId of ["bio", "chem"]) {
      const subject = getSubject(subjectId);
      expect(subject).toBeDefined();
      expect(bossFor(subjectId)?.final).toBe(true);
      for (const section of subject!.sections) {
        expect(bossFor(section.id)).toBeDefined();
      }
    }
    expect(Object.keys(BOSSES)).toHaveLength(9);
  });

  it("picks lines in a stable way", () => {
    const lines = ["a", "b", "c"];
    expect(bossLine(lines, 4)).toBe("b");
    expect(bossLine(lines, -1)).toBe("c");
  });
});
