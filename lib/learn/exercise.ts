import { withinTolerance } from "@/lib/content/arithmetic";

import { parseNumberInput } from "./number-input";

/**
 * One practice exercise in progress (docs/PLAN.md 3.3): numeric answers
 * with a tolerance, up to 2 hints, then the worked solution. Pure, so the
 * exercise screen only holds the state.
 */
export type ExerciseState = {
  attempts: number;
  hintsShown: number;
  /** open: still trying; solved: right answer; shown: solution revealed. */
  status: "open" | "solved" | "shown";
  /** Feedback on the last check. */
  last?: "correct" | "wrong" | "unreadable";
};

/** Wrong answers before the solution is shown anyway. */
export const MAX_ATTEMPTS = 3;

export const freshExercise: ExerciseState = {
  attempts: 0,
  hintsShown: 0,
  status: "open",
};

export function checkAnswer(
  state: ExerciseState,
  input: string,
  exercise: { answer: number; tolerance: number },
): ExerciseState {
  if (state.status !== "open") return state;
  const value = parseNumberInput(input);
  // An unreadable number doesn't cost an attempt.
  if (value === undefined) return { ...state, last: "unreadable" };
  const attempts = state.attempts + 1;
  if (withinTolerance(value, exercise.answer, exercise.tolerance)) {
    return { ...state, attempts, status: "solved", last: "correct" };
  }
  return {
    ...state,
    attempts,
    status: attempts >= MAX_ATTEMPTS ? "shown" : "open",
    last: "wrong",
  };
}

export function showHint(state: ExerciseState, hints: number): ExerciseState {
  if (state.status !== "open" || state.hintsShown >= hints) return state;
  return { ...state, hintsShown: state.hintsShown + 1 };
}

export function showSolution(state: ExerciseState): ExerciseState {
  return state.status === "open" ? { ...state, status: "shown" } : state;
}

export function isExerciseDone(state: ExerciseState): boolean {
  return state.status !== "open";
}
