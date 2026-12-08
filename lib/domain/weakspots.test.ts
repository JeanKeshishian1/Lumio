import { describe, expect, it } from "vitest";

import { seededRandom } from "@/lib/quiz/draw";

import { daySeed, pickWeakSpots, topicAccuracy, weakTopics } from "./weakspots";

const answers = (topic: string, right: number, wrong: number) => [
  ...Array.from({ length: right }, (_, i) => ({
    questionId: `${topic}.q${String(i + 1).padStart(2, "0")}`,
    correct: true,
  })),
  ...Array.from({ length: wrong }, (_, i) => ({
    questionId: `${topic}.q${String(i + 50).padStart(2, "0")}`,
    correct: false,
  })),
];

describe("topicAccuracy", () => {
  it("counts topic questions and ignores ladder bank questions", () => {
    const acc = topicAccuracy([
      ...answers("bio.body.t04", 3, 1),
      { questionId: "bio.body.c02.pair1.q01", correct: false },
    ]);
    expect([...acc]).toEqual([["bio.body.t04", { right: 3, total: 4 }]]);
  });
});

describe("weakTopics", () => {
  it("keeps topics below 80% with enough answers, weakest first", () => {
    const acc = topicAccuracy([
      ...answers("bio.body.t01", 2, 3), // 40%
      ...answers("bio.body.t02", 3, 2), // 60%
      ...answers("bio.body.t03", 5, 0), // 100%: not weak
      ...answers("bio.body.t04", 0, 2), // too few answers
    ]);
    expect(weakTopics(acc)).toEqual([
      { topicId: "bio.body.t01", score: 0.4 },
      { topicId: "bio.body.t02", score: 0.6 },
    ]);
  });
});

describe("pickWeakSpots", () => {
  const random = () => seededRandom(1);

  it("caps mistakes at 60% and fills from weak topics", () => {
    const mistakes = Array.from({ length: 12 }, (_, i) => `m${i}`);
    const picked = pickWeakSpots({
      mistakes,
      topicQuestions: [
        ["a1", "a2", "a3"],
        ["b1", "b2", "b3"],
      ],
      random: random(),
    });
    expect(picked).toHaveLength(10);
    expect(picked.filter((id) => id.startsWith("m"))).toHaveLength(6);
    expect(new Set(picked).size).toBe(10);
    // The oldest mistakes are the ones kept.
    expect(picked.filter((id) => id.startsWith("m")).sort()).toEqual(
      ["m0", "m1", "m2", "m3", "m4", "m5"].sort(),
    );
  });

  it("tops up with more mistakes when topics run out", () => {
    const picked = pickWeakSpots({
      mistakes: Array.from({ length: 12 }, (_, i) => `m${i}`),
      topicQuestions: [["a1"]],
      random: random(),
    });
    expect(picked).toHaveLength(10);
    expect(picked).toContain("a1");
  });

  it("never repeats a question that is both a mistake and a topic question", () => {
    const picked = pickWeakSpots({
      mistakes: ["a1"],
      topicQuestions: [["a1", "a2"]],
      random: random(),
    });
    expect(picked.sort()).toEqual(["a1", "a2"]);
  });

  it("is empty with nothing to practise", () => {
    expect(
      pickWeakSpots({ mistakes: [], topicQuestions: [], random: random() }),
    ).toEqual([]);
  });

  it("gives the same round all day and a new one the next day", () => {
    const run = (date: string) =>
      pickWeakSpots({
        mistakes: [],
        topicQuestions: [Array.from({ length: 30 }, (_, i) => `q${i}`)],
        random: seededRandom(daySeed(date)),
      });
    expect(run("2026-12-08")).toEqual(run("2026-12-08"));
    expect(run("2026-12-08")).not.toEqual(run("2026-12-09"));
  });
});
