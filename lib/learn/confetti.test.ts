import { describe, expect, it } from "vitest";

import { seededRandom } from "@/lib/quiz/draw";

import { confettiPieces, parseCelebrated } from "./confetti";

describe("confettiPieces", () => {
  it("keeps pieces on screen with hues around the accent", () => {
    const pieces = confettiPieces(60, 290, seededRandom(3));
    expect(pieces).toHaveLength(60);
    for (const piece of pieces) {
      expect(piece.left).toBeGreaterThanOrEqual(0);
      expect(piece.left).toBeLessThan(100);
      expect(piece.duration).toBeGreaterThan(1);
      expect([290, 2, 74, 146, 218]).toContain(piece.hue);
    }
  });
});

describe("parseCelebrated", () => {
  it("reads a stored list and survives junk", () => {
    expect(parseCelebrated('["bio.botany.t01", 3]')).toEqual(
      new Set(["bio.botany.t01"]),
    );
    expect(parseCelebrated("not json")).toEqual(new Set());
    expect(parseCelebrated(null)).toEqual(new Set());
  });
});
