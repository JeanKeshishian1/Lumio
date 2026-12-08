import { describe, expect, it } from "vitest";
import {
  chapterResults,
  minutesUsed,
  questionTopic,
  simulatorScope,
} from "./simulator";

const chapters = [
  {
    id: "bio.a.c01",
    title: "One",
    sectionTitle: "A",
    topicIds: ["bio.a.t01", "bio.a.t02"],
  },
  { id: "bio.a.c02", title: "Two", sectionTitle: "A", topicIds: ["bio.a.t03"] },
  {
    id: "bio.b.c01",
    title: "Three",
    sectionTitle: "B",
    topicIds: ["bio.b.t01"],
  },
  {
    id: "bio.b.c02",
    title: "Four",
    sectionTitle: "B",
    topicIds: ["bio.b.t02"],
  },
];

describe("simulator helpers", () => {
  it("keeps simulator goes apart from the mock exam", () => {
    expect(simulatorScope("bio")).toBe("bio.full");
    expect(simulatorScope("bio")).toMatch(/^[a-z0-9.]+$/);
  });

  it("finds a question's topic", () => {
    expect(questionTopic("chem.organic.t32.q04")).toBe("chem.organic.t32");
  });
});

describe("chapterResults", () => {
  const answers = [
    { questionId: "bio.a.t01.q01", correct: true },
    { questionId: "bio.a.t02.q03", correct: false },
    { questionId: "bio.a.t03.q01", correct: true },
    { questionId: "bio.a.t03.q02", correct: true },
    { questionId: "bio.b.t01.q01", correct: false },
    { questionId: "bio.b.t01.q02", correct: false },
    { questionId: "bio.x.t09.q01", correct: false }, // Not in the subject.
  ];

  it("scores each chapter and lists the weakest first", () => {
    const results = chapterResults(chapters, answers);
    expect(results.map((r) => [r.id, r.right, r.asked])).toEqual([
      ["bio.b.c01", 0, 2],
      ["bio.a.c01", 1, 2],
      ["bio.a.c02", 2, 2],
      ["bio.b.c02", 0, 0],
    ]);
    expect(results.map((r) => r.weak)).toEqual([true, true, false, false]);
    expect(results[3].fraction).toBeUndefined();
  });

  it("keeps syllabus order for ties", () => {
    const results = chapterResults(chapters, [
      { questionId: "bio.b.t02.q01", correct: true },
      { questionId: "bio.a.t03.q01", correct: true },
    ]);
    expect(results.map((r) => r.id)).toEqual([
      "bio.a.c02",
      "bio.b.c02",
      "bio.a.c01",
      "bio.b.c01",
    ]);
  });

  it("calls exactly 70% not weak", () => {
    const seven = Array.from({ length: 10 }, (_, i) => ({
      questionId: `bio.a.t03.q${String(i).padStart(2, "0")}`,
      correct: i < 7,
    }));
    expect(chapterResults(chapters, seven)[0].weak).toBe(false);
  });
});

describe("minutesUsed", () => {
  it("rounds to whole minutes within the time allowed", () => {
    expect(minutesUsed("2026-12-08T10:00:00Z", "2026-12-08T10:41:40Z")).toBe(
      42,
    );
    expect(minutesUsed("2026-12-08T10:00:00Z", "2026-12-08T12:00:00Z")).toBe(
      90,
    );
    expect(minutesUsed("2026-12-08T10:00:00Z", "2026-12-08T10:00:10Z")).toBe(1);
    expect(minutesUsed(null, "2026-12-08T10:00:00Z")).toBeUndefined();
  });
});
