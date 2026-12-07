import { describe, expect, it } from "vitest";

import { lastAnsweredWrong } from "./mistakes";

describe("lastAnsweredWrong", () => {
  it("keeps questions whose latest answer is wrong", () => {
    const set = lastAnsweredWrong([
      {
        questionId: "a.q01",
        correct: false,
        answeredAt: "2026-12-01T10:00:00Z",
      },
      {
        questionId: "a.q01",
        correct: true,
        answeredAt: "2026-12-02T10:00:00Z",
      },
      {
        questionId: "a.q02",
        correct: true,
        answeredAt: "2026-12-01T10:00:00Z",
      },
      {
        questionId: "a.q02",
        correct: false,
        answeredAt: "2026-12-03T10:00:00Z",
      },
      {
        questionId: "a.q03",
        correct: false,
        answeredAt: "2026-12-03T10:00:00Z",
      },
    ]);
    expect([...set].sort()).toEqual(["a.q02", "a.q03"]);
  });

  it("goes by time, not by list order", () => {
    const set = lastAnsweredWrong([
      {
        questionId: "a.q01",
        correct: true,
        answeredAt: "2026-12-05T10:00:00Z",
      },
      {
        questionId: "a.q01",
        correct: false,
        answeredAt: "2026-12-01T10:00:00Z",
      },
    ]);
    expect(set.size).toBe(0);
  });
});
