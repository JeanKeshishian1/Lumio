import { describe, expect, it } from "vitest";

import { afterReview, isDue, startReview, type ReviewState } from "./review";

const now = new Date("2026-12-07T09:00:00Z");
const today = "2026-12-07";

function run(
  kind: "question" | "flashcard",
  answers: boolean[],
  start?: ReviewState,
): ReviewState | undefined {
  let state = start;
  for (const correct of answers) {
    state = afterReview(kind, state, correct, today, now);
  }
  return state;
}

describe("question review", () => {
  it("starts due tomorrow after a mistake", () => {
    expect(run("question", [false])).toEqual({
      step: 1,
      dueOn: "2026-12-08",
      masteredAt: null,
      lastResult: false,
    });
  });

  it("needs no item for a right answer", () => {
    expect(run("question", [true])).toBeUndefined();
  });

  it("goes 1 → 3 → 7 days, then mastered", () => {
    const states = [false, true, true, true].reduce<
      (ReviewState | undefined)[]
    >(
      (acc, correct) => [
        ...acc,
        afterReview("question", acc.at(-1), correct, today, now),
      ],
      [],
    );
    expect(states.map((s) => s?.dueOn)).toEqual([
      "2026-12-08",
      "2026-12-10",
      "2026-12-14",
      null,
    ]);
    expect(states[3]?.masteredAt).toBe(now.toISOString());
  });

  it("resets to 1 day on a mistake, even when mastered", () => {
    const mastered = run("question", [false, true, true, true]);
    expect(run("question", [false], mastered)).toMatchObject({
      step: 1,
      dueOn: "2026-12-08",
      masteredAt: null,
    });
  });
});

describe("flashcard review", () => {
  it("goes 1 → 3 → 7 → 14 → 30 and stays at 30", () => {
    const start = startReview(today);
    const steps = [true, true, true, true, true].reduce<ReviewState[]>(
      (acc, correct) => [
        ...acc,
        afterReview("flashcard", acc.at(-1) ?? start, correct, today, now)!,
      ],
      [],
    );
    expect(steps.map((s) => s.step)).toEqual([3, 7, 14, 30, 30]);
    expect(steps.map((s) => s.masteredAt !== null)).toEqual([
      false,
      false,
      true,
      true,
      true,
    ]);
    expect(steps[4].dueOn).toBe("2027-01-06");
  });

  it("goes back to 1 day on Again", () => {
    const at14 = run("flashcard", [true, true, true], startReview(today));
    expect(run("flashcard", [false], at14)?.step).toBe(1);
  });
});

describe("isDue", () => {
  it("is due on and after its day", () => {
    const state = startReview(today);
    expect(isDue(state, "2026-12-07")).toBe(false);
    expect(isDue(state, "2026-12-08")).toBe(true);
    expect(isDue({ ...state, dueOn: null }, "2030-01-01")).toBe(false);
  });
});
