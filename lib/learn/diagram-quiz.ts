/**
 * The mini quiz on a lesson picture (docs/PLAN.md 3.12): the learner sees one
 * part of the drawing marked and picks its name from four. Pure; the caller
 * passes the random source so tests can fix it.
 */

/** Rounds in one go (fewer when the picture has fewer labels). */
export const DIAGRAM_ROUNDS = 5;
/** Choices per round, the right one included. */
export const DIAGRAM_CHOICES = 4;

export type DiagramRound = {
  /** Index of the part to name, into the figure's labels. */
  target: number;
  /** Indexes of the labels offered, the target among them. */
  choices: number[];
};

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A fresh set of rounds over `count` labels, each part asked at most once. */
export function diagramRounds(
  count: number,
  random: () => number,
): DiagramRound[] {
  const all = Array.from({ length: count }, (_, i) => i);
  return shuffled(all, random)
    .slice(0, DIAGRAM_ROUNDS)
    .map((target) => {
      const others = shuffled(
        all.filter((i) => i !== target),
        random,
      ).slice(0, DIAGRAM_CHOICES - 1);
      return { target, choices: shuffled([target, ...others], random) };
    });
}
