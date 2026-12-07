import { describe, expect, it } from "vitest";

import { activityByDay, mistakesBySection } from "./activity";

describe("activityByDay", () => {
  it("counts things done per local day, oldest first", () => {
    const days = activityByDay(
      [
        "2027-03-09T22:30:00Z", // 23:30 in Oslo: 9 March
        "2027-03-09T23:30:00Z", // 00:30 in Oslo: 10 March
        "2027-03-10T12:00:00Z",
        "2027-02-01T12:00:00Z", // too old
        "not a date",
      ],
      "Europe/Oslo",
      "2027-03-10",
      3,
    );
    expect(days).toEqual([
      { date: "2027-03-08", count: 0 },
      { date: "2027-03-09", count: 1 },
      { date: "2027-03-10", count: 2 },
    ]);
  });

  it("uses the learner's zone across a DST change", () => {
    // Clocks go forward in Oslo on 28 March 2027 at 02:00.
    const days = activityByDay(
      ["2027-03-27T23:30:00Z", "2027-03-28T22:30:00Z"],
      "Europe/Oslo",
      "2027-03-29",
      2,
    );
    expect(days).toEqual([
      { date: "2027-03-28", count: 1 },
      { date: "2027-03-29", count: 1 },
    ]);
  });
});

describe("mistakesBySection", () => {
  it("groups missed questions by section, most open first", () => {
    expect(
      mistakesBySection([
        { itemId: "chem.organic.t32.q04", mastered: false },
        { itemId: "bio.botany.t01.q01", mastered: true },
        { itemId: "chem.organic.t30.q01", mastered: false },
        { itemId: "chem.organic.t30.q02", mastered: true },
        { itemId: "bio.zoology.t02.q03", mastered: false },
      ]),
    ).toEqual([
      { sectionId: "chem.organic", open: 2, mastered: 1 },
      { sectionId: "bio.zoology", open: 1, mastered: 0 },
      { sectionId: "bio.botany", open: 0, mastered: 1 },
    ]);
  });
});
