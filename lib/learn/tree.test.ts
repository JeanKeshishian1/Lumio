import { describe, expect, it } from "vitest";

import { getSubject } from "@/lib/content";

import { buildSubjectTree, type LearnerState } from "./tree";

const biology = getSubject("bio")!;
const done = { explanationRead: true, exercisesDone: false, quizPassed: true };

function state(overrides: Partial<LearnerState> = {}): LearnerState {
  return {
    facts: new Map(),
    written: new Set(["bio.botany.t01", "bio.botany.t02"]),
    calculations: new Set(),
    ladderPassed: new Set(),
    banksWritten: new Set(["bio.botany.c01.chapter"]),
    examsPassed: new Set(),
    ...overrides,
  };
}

describe("buildSubjectTree", () => {
  it("starts at zero with every topic listed", () => {
    const tree = buildSubjectTree(biology, state());
    expect(tree.fraction).toBe(0);
    expect(tree.topicCount).toBe(88);
    expect(tree.topicsDone).toBe(0);
    expect(tree.sections.map((s) => s.title)).toEqual([
      "Botany",
      "Zoology",
      "Human body",
      "General Biology",
    ]);
    expect(tree.upNext?.id).toBe("bio.botany.t01");
  });

  it("fills topics, then the chapter with its quiz, then the section", () => {
    const facts = new Map([
      ["bio.botany.t01", done],
      ["bio.botany.t02", done],
    ]);
    const botany = () => tree.sections[0];
    let tree = buildSubjectTree(biology, state({ facts }));
    expect(botany().topicsDone).toBe(2);
    // Two topics done, chapter quiz not yet: 2 of 3 chapter steps.
    expect(botany().chapters[0].fraction).toBeCloseTo(2 / 3);
    expect(botany().chapters[0].complete).toBe(false);

    tree = buildSubjectTree(
      biology,
      state({ facts, ladderPassed: new Set(["bio.botany.c01.chapter"]) }),
    );
    expect(botany().chapters[0].complete).toBe(true);
    // Chapter done, section exam not yet: 2 of 3 section steps.
    expect(botany().fraction).toBeCloseTo(2 / 3);
    expect(botany().chapters[0].ladder).toMatchObject([
      {
        bankId: "bio.botany.c01.chapter",
        unlocked: true,
        passed: true,
        written: true,
      },
    ]);
    // Nothing else written yet, so there's no next topic.
    expect(tree.upNext).toBeUndefined();
  });

  it("needs the exercises step only in calculation topics", () => {
    const facts = new Map([["bio.botany.t01", done]]);
    const plain = buildSubjectTree(biology, state({ facts }));
    const calc = buildSubjectTree(
      biology,
      state({ facts, calculations: new Set(["bio.botany.t01"]) }),
    );
    expect(plain.sections[0].chapters[0].topics[0].complete).toBe(true);
    expect(calc.sections[0].chapters[0].topics[0].complete).toBe(false);
  });
});
