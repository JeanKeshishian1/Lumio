import { describe, expect, it } from "vitest";

import {
  MAX_ATTEMPTS,
  checkAnswer,
  freshExercise,
  isExerciseDone,
  showHint,
  showSolution,
} from "./exercise";

const exercise = { answer: 2, tolerance: 0.01 };

describe("practice exercise", () => {
  it("solves with an answer inside the tolerance, comma or dot", () => {
    const state = checkAnswer(freshExercise, "2,005", exercise);
    expect(state).toMatchObject({
      status: "solved",
      last: "correct",
      attempts: 1,
    });
    expect(isExerciseDone(state)).toBe(true);
  });

  it("counts wrong answers and shows the solution after the last one", () => {
    let state = freshExercise;
    for (let i = 1; i < MAX_ATTEMPTS; i += 1) {
      state = checkAnswer(state, "3", exercise);
      expect(state).toMatchObject({ status: "open", last: "wrong" });
    }
    state = checkAnswer(state, "3", exercise);
    expect(state.status).toBe("shown");
  });

  it("doesn't count an answer it can't read", () => {
    const state = checkAnswer(freshExercise, "two", exercise);
    expect(state).toMatchObject({ attempts: 0, last: "unreadable" });
  });

  it("shows hints up to the number there are", () => {
    let state = showHint(freshExercise, 2);
    state = showHint(state, 2);
    state = showHint(state, 2);
    expect(state.hintsShown).toBe(2);
  });

  it("reveals the solution on request, and then stops changing", () => {
    const shown = showSolution(freshExercise);
    expect(shown.status).toBe("shown");
    expect(checkAnswer(shown, "2", exercise)).toBe(shown);
  });
});
