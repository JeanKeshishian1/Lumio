import { describe, expect, it } from "vitest";

import {
  BLOOM_STAGES,
  COSTUMES,
  bloomFor,
  isUnlocked,
  nextBloom,
  parseCostume,
} from "./bloom";

describe("bloomFor", () => {
  it("grows with the level", () => {
    expect(bloomFor(1).name).toBe("Sprout");
    expect(bloomFor(3).name).toBe("Bud");
    expect(bloomFor(4).name).toBe("Daisy");
    expect(bloomFor(7).name).toBe("Full bloom");
    expect(bloomFor(30).name).toBe("Champion bloom");
  });

  it("never loses petals on the way up", () => {
    for (let i = 1; i < BLOOM_STAGES.length; i += 1) {
      expect(BLOOM_STAGES[i].petals).toBeGreaterThan(
        BLOOM_STAGES[i - 1].petals,
      );
    }
  });

  it("names the next stage", () => {
    expect(nextBloom(5)?.name).toBe("Full bloom");
    expect(nextBloom(11)).toBeUndefined();
  });
});

describe("costumes", () => {
  it("unlock one by one, in order", () => {
    const levels = COSTUMES.map((c) => c.unlockLevel);
    expect([...levels].sort((a, b) => a - b)).toEqual(levels);
    expect(new Set(levels).size).toBe(levels.length);
    expect(isUnlocked("cone", 1)).toBe(false);
    expect(isUnlocked("cone", 2)).toBe(true);
  });

  it("drops unknown or still-locked saved choices", () => {
    expect(parseCostume("cone", 5)).toBe("cone");
    expect(parseCostume("dunce", 5)).toBeUndefined();
    expect(parseCostume("crown", 50)).toBeUndefined();
    expect(parseCostume(null, 50)).toBeUndefined();
  });
});
