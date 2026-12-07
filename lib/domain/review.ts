import { addDays, type LocalDate } from "./dates";

/**
 * Spaced review (docs/PLAN.md 3.4).
 *
 * Questions: answering one wrong anywhere makes it a review item due the
 * next day. Right on review moves it 1 → 3 → 7 days; right after the
 * 7-day step it's mastered and stops coming back. Wrong at any step,
 * mastered or not, sends it back to 1 day.
 *
 * Flashcards: every card of a topic joins once its deck is finished, due
 * the next day. "Got it" moves it 1 → 3 → 7 → 14 → 30 days and it counts
 * as mastered after the 7-day step, but keeps resurfacing every 30 days.
 * "Again" sends it back to 1 day.
 */
export type ReviewKind = "question" | "flashcard";

export const REVIEW_STEPS: Record<ReviewKind, readonly number[]> = {
  question: [1, 3, 7],
  flashcard: [1, 3, 7, 14, 30],
};

/** The step after which an item counts as mastered. */
export const MASTERED_AFTER = 7;

export type ReviewState = {
  /** Days in the current interval: 1, 3, 7, 14 or 30. */
  step: number;
  /** When it's next due; null once a question is mastered. */
  dueOn: LocalDate | null;
  /** When it was mastered, as an ISO instant. */
  masteredAt: string | null;
  lastResult: boolean;
};

/** A new item, due the next day. */
export function startReview(today: LocalDate, correct = false): ReviewState {
  return {
    step: 1,
    dueOn: addDays(today, 1),
    masteredAt: null,
    lastResult: correct,
  };
}

/**
 * The item's state after an answer on review. `prev` undefined means it
 * isn't an item yet: a wrong question answer starts one, a right one
 * doesn't need one.
 */
export function afterReview(
  kind: ReviewKind,
  prev: ReviewState | undefined,
  correct: boolean,
  today: LocalDate,
  now: Date,
): ReviewState | undefined {
  if (!correct) return startReview(today);
  if (!prev) return kind === "flashcard" ? startReview(today, true) : undefined;

  const steps = REVIEW_STEPS[kind];
  const at = Math.max(0, steps.indexOf(prev.step));
  const mastering = prev.step >= MASTERED_AFTER;
  const masteredAt = prev.masteredAt ?? (mastering ? now.toISOString() : null);

  if (kind === "question" && mastering) {
    return { step: prev.step, dueOn: null, masteredAt, lastResult: true };
  }
  const step = steps[Math.min(at + 1, steps.length - 1)];
  return { step, dueOn: addDays(today, step), masteredAt, lastResult: true };
}

export function isDue(state: ReviewState, today: LocalDate): boolean {
  return state.dueOn !== null && state.dueOn <= today;
}
