import { describe, expect, it } from "vitest";
import { DIAGRAM_CHOICES, DIAGRAM_ROUNDS, diagramRounds } from "./diagram-quiz";

/** A small repeatable random source. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

describe("diagramRounds", () => {
  it("asks five different parts, each with four distinct choices", () => {
    const rounds = diagramRounds(9, seeded(1));
    expect(rounds).toHaveLength(DIAGRAM_ROUNDS);
    expect(new Set(rounds.map((r) => r.target)).size).toBe(DIAGRAM_ROUNDS);
    for (const round of rounds) {
      expect(round.choices).toHaveLength(DIAGRAM_CHOICES);
      expect(new Set(round.choices).size).toBe(DIAGRAM_CHOICES);
      expect(round.choices).toContain(round.target);
      for (const c of round.choices) expect(c).toBeLessThan(9);
    }
  });

  it("asks every part once when the picture has only four labels", () => {
    const rounds = diagramRounds(4, seeded(7));
    expect(rounds.map((r) => r.target).sort()).toEqual([0, 1, 2, 3]);
    for (const round of rounds) {
      expect([...round.choices].sort()).toEqual([0, 1, 2, 3]);
    }
  });

  it("varies between goes", () => {
    const a = diagramRounds(10, seeded(1)).map((r) => r.target);
    const b = diagramRounds(10, seeded(2)).map((r) => r.target);
    expect(a).not.toEqual(b);
  });
});
