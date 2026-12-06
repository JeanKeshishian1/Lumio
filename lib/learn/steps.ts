/**
 * Keys for the ticks inside a topic, as stored in step_progress.step_key.
 * Explanation sections are numbered from 1 in the order of the topic file.
 */
export function explanationStepKey(section: number): string {
  return `explanation.${section}`;
}

/** Every explanation step key of a topic with `sections` sections. */
export function explanationStepKeys(sections: number): string[] {
  return Array.from({ length: sections }, (_, i) => explanationStepKey(i + 1));
}

/** True when `section` is a real section number for a topic. */
export function isSectionNumber(section: number, sections: number): boolean {
  return Number.isInteger(section) && section >= 1 && section <= sections;
}

/** Ticked when the learner finishes a round of the topic's flashcards. */
export const FLASHCARDS_STEP = "flashcards.done";
