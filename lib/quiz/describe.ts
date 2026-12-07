import type { Given, PlayableQuestion } from "./grade";
import { GivenSchema } from "./given";

/**
 * Answers as short lines of text, for the mistakes notebook (PLAN 3.4):
 * the right answer, and what the learner gave. One line per part.
 */
export function rightAnswer(question: PlayableQuestion): string[] {
  switch (question.type) {
    case "single":
      return [question.options[question.answer].text];
    case "multiple":
      return question.answer.map((i) => question.options[i].text);
    case "true_false":
      return [question.answer ? "True" : "False"];
    case "matching":
      return question.pairs.map((p) => `${p.left} → ${p.right}`);
    case "ordering":
      return question.items.map((item, i) => `${i + 1}. ${item}`);
    case "fill_blank":
      return [question.answer[0]];
    case "numeric":
      return [withUnit(String(question.answer), question.unit)];
    case "multi_step":
      return question.steps.map((s) => withUnit(String(s.answer), s.unit));
  }
}

/**
 * What the learner gave, or undefined if it can't be read (an old shape,
 * or a given for another type).
 */
export function givenAnswer(
  question: PlayableQuestion,
  raw: unknown,
): string[] | undefined {
  const parsed = GivenSchema.safeParse(raw);
  if (!parsed.success || parsed.data.type !== question.type) return undefined;
  const given: Given = parsed.data;
  const blank = "(left blank)";
  switch (question.type) {
    case "single": {
      const option = question.options[given.value as number];
      return option ? [option.text] : undefined;
    }
    case "multiple": {
      const picked = (given.value as number[])
        .map((i) => question.options[i]?.text)
        .filter((t) => t !== undefined);
      return picked.length ? picked : ["(nothing picked)"];
    }
    case "true_false":
      return [given.value ? "True" : "False"];
    case "matching":
      return question.pairs.map(
        (p, i) =>
          `${p.left} → ${question.pairs[(given.value as number[])[i]]?.right ?? blank}`,
      );
    case "ordering":
      return (given.value as number[]).map(
        (item, i) => `${i + 1}. ${question.items[item] ?? blank}`,
      );
    case "fill_blank":
      return [(given.value as string).trim() || blank];
    case "numeric":
      return [withUnit((given.value as string).trim(), question.unit)];
    case "multi_step":
      return question.steps.map((s, i) =>
        withUnit(((given.value as string[])[i] ?? "").trim(), s.unit),
      );
  }
}

function withUnit(value: string, unit: string): string {
  if (!value) return "(left blank)";
  return unit ? `${value} ${unit}` : value;
}
