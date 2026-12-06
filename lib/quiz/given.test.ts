import { describe, expect, it } from "vitest";

import { GivenSchema, SubmittedAnswersSchema } from "./given";

describe("GivenSchema", () => {
  it("accepts each shape", () => {
    for (const given of [
      { type: "single", value: 2 },
      { type: "multiple", value: [0, 3] },
      { type: "true_false", value: false },
      { type: "matching", value: [2, 0, 1] },
      { type: "ordering", value: [1, 0, 2] },
      { type: "fill_blank", value: "H2O" },
      { type: "numeric", value: "−3" },
      { type: "multi_step", value: ["1", "2"] },
    ]) {
      expect(GivenSchema.safeParse(given).success).toBe(true);
    }
  });

  it("refuses mismatched or oversized values", () => {
    expect(GivenSchema.safeParse({ type: "single", value: "1" }).success).toBe(
      false,
    );
    expect(
      GivenSchema.safeParse({ type: "numeric", value: "9".repeat(500) })
        .success,
    ).toBe(false);
    expect(
      GivenSchema.safeParse({ type: "diagram_label", value: {} }).success,
    ).toBe(false);
    expect(SubmittedAnswersSchema.safeParse([]).success).toBe(false);
  });
});
