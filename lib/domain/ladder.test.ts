import { describe, expect, it } from "vitest";

import { chapterLadder } from "./ladder";

const t = (n: number) => `chem.general.t0${n}`;

describe("chapterLadder", () => {
  it("gives a chapter of 2 one chapter quiz over both topics", () => {
    const ladder = chapterLadder(
      "bio.botany.c01",
      ["a", "b"],
      new Set(),
      new Set(),
    );
    expect(ladder).toEqual([
      {
        quiz: "chapter",
        bankId: "bio.botany.c01.chapter",
        topicIds: ["a", "b"],
        unlocked: false,
        passed: false,
      },
    ]);
  });

  it("opens the pair quiz once its two topic quizzes are passed", () => {
    const topics = [t(1), t(2), t(3)];
    const ladder = chapterLadder(
      "chem.general.c01",
      topics,
      new Set([t(1), t(2)]),
      new Set(),
    );
    expect(ladder.map((s) => [s.quiz, s.topicIds, s.unlocked])).toEqual([
      ["pair1", [t(1), t(2)], true],
      ["chapter", topics, false],
    ]);
  });

  it("splits a chapter of 4 into two pairs and marks passed quizzes", () => {
    const topics = [t(1), t(2), t(3), t(4)];
    const ladder = chapterLadder(
      "chem.general.c04",
      topics,
      new Set(topics),
      new Set(["chem.general.c04.pair2"]),
    );
    expect(
      ladder.map((s) => [s.quiz, s.topicIds.length, s.unlocked, s.passed]),
    ).toEqual([
      ["pair1", 2, true, false],
      ["pair2", 2, true, true],
      ["chapter", 4, true, false],
    ]);
    expect(ladder[1].topicIds).toEqual([t(3), t(4)]);
  });
});
