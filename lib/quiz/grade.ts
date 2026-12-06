import { withinTolerance } from "@/lib/content/arithmetic";
import type { Question } from "@/lib/content";
import { parseNumberInput } from "@/lib/learn/number-input";

/**
 * What the learner gave for a question, one shape per type:
 * - single: the option index; multiple: the option indexes;
 * - true_false: true or false;
 * - matching: for each left item (in file order), the index of the pair
 *   whose right side they picked;
 * - ordering: the item indexes (file order) in the order they put them;
 * - fill_blank and numeric: the text they typed;
 * - multi_step: the text typed for each step.
 */
export type Given =
  | { type: "single"; value: number }
  | { type: "multiple"; value: number[] }
  | { type: "true_false"; value: boolean }
  | { type: "matching"; value: number[] }
  | { type: "ordering"; value: number[] }
  | { type: "fill_blank"; value: string }
  | { type: "numeric"; value: string }
  | { type: "multi_step"; value: string[] };

export type Grade = {
  correct: boolean;
  /** Per part, for matching, ordering and multi-step feedback. */
  parts?: boolean[];
};

/** Question types the quiz can show today. Diagram labeling waits for figures. */
export const PLAYABLE_TYPES = [
  "single",
  "multiple",
  "true_false",
  "matching",
  "ordering",
  "fill_blank",
  "numeric",
  "multi_step",
] as const;

export type PlayableQuestion = Extract<
  Question,
  { type: (typeof PLAYABLE_TYPES)[number] }
>;

export function isPlayable(question: Question): question is PlayableQuestion {
  return (PLAYABLE_TYPES as readonly string[]).includes(question.type);
}

/** Grades an answer. A given of the wrong type is simply wrong. */
export function grade(question: PlayableQuestion, given: Given): Grade {
  if (given.type !== question.type) return { correct: false };
  switch (question.type) {
    case "single":
      return { correct: given.value === question.answer };
    case "multiple": {
      const picked = new Set(given.value as number[]);
      return {
        correct:
          picked.size === question.answer.length &&
          question.answer.every((i) => picked.has(i)),
      };
    }
    case "true_false":
      return { correct: given.value === question.answer };
    case "matching": {
      const value = given.value as number[];
      const parts = question.pairs.map((_, i) => value[i] === i);
      return { correct: parts.every(Boolean), parts };
    }
    case "ordering": {
      const value = given.value as number[];
      const parts = question.items.map((_, i) => value[i] === i);
      return {
        correct: value.length === question.items.length && parts.every(Boolean),
        parts,
      };
    }
    case "fill_blank": {
      const typed = normalizeText(given.value as string);
      return {
        correct: question.answer.some((a) => normalizeText(a) === typed),
      };
    }
    case "numeric":
      return { correct: numericCorrect(given.value as string, question) };
    case "multi_step": {
      const value = given.value as string[];
      const parts = question.steps.map((step, i) =>
        numericCorrect(value[i] ?? "", step),
      );
      return { correct: parts.every(Boolean), parts };
    }
  }
}

function numericCorrect(
  typed: string,
  expected: { answer: number; tolerance: number },
): boolean {
  const value = parseNumberInput(typed);
  return (
    value !== undefined &&
    withinTolerance(value, expected.answer, expected.tolerance)
  );
}

/**
 * Text answers are compared ignoring case, extra spaces, a final full stop
 * and how sub- and superscripts are typed (H₂O matches H2O).
 */
export function normalizeText(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.$/, "");
}
