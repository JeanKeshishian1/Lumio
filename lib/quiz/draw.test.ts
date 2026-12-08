import { describe, expect, it } from "vitest";

import type { Question } from "@/lib/content";

import {
  drawExam,
  drawSimulator,
  drawLadderQuiz,
  drawQuiz,
  isPass,
  scrambled,
  score,
  seededRandom,
  shuffle,
} from "./draw";

const question = (n: number, extra: Partial<Question> = {}): Question =>
  ({
    id: `bio.botany.t01.q${String(n).padStart(2, "0")}`,
    prompt: "Q",
    explanation: "E",
    difficulty: 1,
    tags: [],
    type: "true_false",
    answer: true,
    ...extra,
  }) as Question;

describe("drawQuiz", () => {
  const bank = Array.from({ length: 12 }, (_, i) => question(i + 1));

  it("draws the asked number, in bank order, the same way for a seed", () => {
    const a = drawQuiz(bank, 8, seededRandom(42));
    const b = drawQuiz(bank, 8, seededRandom(42));
    expect(a).toHaveLength(8);
    expect(a).toEqual(b);
    const positions = a.map((q) => bank.indexOf(q));
    expect(positions).toEqual([...positions].sort((x, y) => x - y));
  });

  it("skips retired and not-yet-playable questions", () => {
    const mixed = [
      question(1, { retired: true }),
      question(2, {
        type: "diagram_label",
        figure: "f",
        parts: [],
      } as Partial<Question>),
      question(3),
    ];
    expect(drawQuiz(mixed, 8, seededRandom(1)).map((q) => q.id)).toEqual([
      "bio.botany.t01.q03",
    ]);
  });
});

describe("shuffling", () => {
  it("keeps every item", () => {
    expect(shuffle([1, 2, 3, 4], seededRandom(7)).sort()).toEqual([1, 2, 3, 4]);
  });

  it("never hands out an ordering that is already solved", () => {
    for (let seed = 0; seed < 50; seed += 1) {
      const order = scrambled(3, seededRandom(seed));
      expect(order).not.toEqual([0, 1, 2]);
      expect([...order].sort()).toEqual([0, 1, 2]);
    }
  });
});

describe("score", () => {
  it("passes at 70%", () => {
    expect(score([true, true, false])).toBeCloseTo(2 / 3);
    expect(isPass(score([true, true, false]))).toBe(false);
    expect(isPass(0.7)).toBe(true);
    expect(score([])).toBe(0);
  });
});

describe("drawLadderQuiz", () => {
  const topicA = Array.from({ length: 12 }, (_, i) => question(i + 1));
  const topicB = Array.from({ length: 12 }, (_, i) =>
    question(i + 1, {
      id: `bio.botany.t02.q${String(i + 1).padStart(2, "0")}`,
    }),
  );
  const dedicated = Array.from({ length: 4 }, (_, i) =>
    question(i + 1, { id: `bio.botany.c01.chapter.q0${i + 1}` }),
  );

  it("mixes dedicated questions with an even sample of the topics", () => {
    const quiz = drawLadderQuiz(
      dedicated,
      [topicA, topicB],
      10,
      seededRandom(5),
    );
    expect(quiz).toHaveLength(10);
    const ids = quiz.map((q) => q.id);
    expect(ids.filter((id) => id.includes(".c01.")).length).toBe(4);
    expect(ids.filter((id) => id.includes(".t01.")).length).toBe(3);
    expect(ids.filter((id) => id.includes(".t02.")).length).toBe(3);
    expect(new Set(ids).size).toBe(10);
  });

  it("stops early when the banks run out", () => {
    const quiz = drawLadderQuiz(
      dedicated.slice(0, 1),
      [topicA.slice(0, 2)],
      15,
      seededRandom(1),
    );
    expect(quiz).toHaveLength(3);
  });
});

describe("drawExam", () => {
  const bank = (topic: string, n: number) =>
    Array.from({ length: n }, (_, i) =>
      question(i + 1, {
        id: `bio.botany.${topic}.q${String(i + 1).padStart(2, "0")}`,
      }),
    );
  const topics = [bank("t01", 10), bank("t02", 10), bank("t03", 10)];
  const extra = Array.from({ length: 8 }, (_, i) =>
    question(i + 1, { id: `bio.botany.c01.chapter.q0${i + 1}` }),
  );

  it("leans on past mistakes, then cross-topic, then every topic", () => {
    const mistakes = new Set([
      "bio.botany.t03.q01",
      "bio.botany.t03.q02",
      "bio.botany.t03.q03",
    ]);
    const exam = drawExam(topics, extra, mistakes, 20, 0.4, seededRandom(3));
    const ids = exam.map((q) => q.id);
    expect(ids).toHaveLength(20);
    expect(new Set(ids).size).toBe(20);
    for (const id of mistakes) expect(ids).toContain(id);
    expect(ids.filter((id) => id.includes(".c01.")).length).toBe(5);
    for (const t of ["t01", "t02", "t03"]) {
      expect(ids.filter((id) => id.includes(`.${t}.`)).length).toBeGreaterThan(
        3,
      );
    }
  });

  it("caps the mistakes at their share", () => {
    const mistakes = new Set(topics[0].map((q) => q.id));
    const exam = drawExam(topics, [], mistakes, 10, 0.4, seededRandom(9));
    const fromT01 = exam.filter((q) => q.id.includes(".t01.")).length;
    // 4 mistakes, then 2 more t01 questions in the round-robin.
    expect(fromT01).toBe(6);
  });

  it("tops up from cross-topic questions when topics run out", () => {
    const exam = drawExam(
      [bank("t01", 2)],
      extra,
      new Set(),
      8,
      0.4,
      seededRandom(1),
    );
    expect(exam).toHaveLength(8);
  });
});

describe("drawSimulator", () => {
  const bank = (topic: string, n: number) =>
    Array.from({ length: n }, (_, i) =>
      question(i + 1, {
        id: `bio.body.${topic}.q${String(i + 1).padStart(2, "0")}`,
      }),
    );
  // Three chapters: 3 topics, 2 topics, 1 topic.
  const chapters = [
    [bank("t01", 6), bank("t02", 6), bank("t03", 6)],
    [bank("t04", 6), bank("t05", 6)],
    [bank("t06", 6)],
  ];
  const chapterOf = (id: string) =>
    ["t01", "t02", "t03"].some((t) => id.includes(`.${t}.`))
      ? 0
      : ["t04", "t05"].some((t) => id.includes(`.${t}.`))
        ? 1
        : 2;

  it("asks every chapter evenly and spreads over its topics", () => {
    const ids = drawSimulator(chapters, 9, seededRandom(5)).map((q) => q.id);
    expect(new Set(ids).size).toBe(9);
    expect(
      [0, 1, 2].map((c) => ids.filter((id) => chapterOf(id) === c).length),
    ).toEqual([3, 3, 3]);
    for (const t of ["t01", "t02", "t03"]) {
      expect(ids.filter((id) => id.includes(`.${t}.`))).toHaveLength(1);
    }
  });

  it("tops up from bigger chapters when a small one runs out", () => {
    const ids = drawSimulator(chapters, 30, seededRandom(8)).map((q) => q.id);
    expect(new Set(ids).size).toBe(30);
    expect(ids.filter((id) => chapterOf(id) === 2)).toHaveLength(6);
  });

  it("draws differently each go", () => {
    const a = drawSimulator(chapters, 9, seededRandom(1)).map((q) => q.id);
    const b = drawSimulator(chapters, 9, seededRandom(2)).map((q) => q.id);
    expect(a).not.toEqual(b);
  });
});
