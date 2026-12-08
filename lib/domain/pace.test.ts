import { describe, expect, it } from "vitest";

import { catchUpPlan } from "./pace";
import type { SubjectPlan } from "./schedule";

const WEEKLY = [90, 90, 90, 90, 90, 180, 60];

function plan(over: Partial<SubjectPlan>): SubjectPlan {
  return {
    id: "bio",
    deadline: "2027-07-25",
    daysLeft: 200,
    reviewFrom: "2027-07-05",
    reviewing: false,
    totalMinutes: 10_000,
    remainingMinutes: 8_000,
    capacityMinutes: 20_000,
    share: 0.4,
    targetMinutes: 40,
    doneTodayMinutes: 0,
    targetTopics: [],
    pace: "behind",
    doneMinutes: 2_000,
    expectedMinutes: 2_420,
    recentMinutes: 700,
    ...over,
  };
}

describe("catchUpPlan", () => {
  it("spreads the gap over the study days of the next two weeks", () => {
    const c = catchUpPlan(plan({}), "2026-12-14", WEEKLY)!;
    expect(c.behindMinutes).toBe(420);
    expect(c.studyDays).toBe(14);
    expect(c.extraPerStudyDay).toBe(30); // 420 / 14 = 30
    expect(c.caughtUpBy).toBe("2026-12-27");
  });

  it("skips days without a budget", () => {
    const c = catchUpPlan(plan({}), "2026-12-14", [90, 90, 90, 90, 90, 0, 0])!;
    expect(c.studyDays).toBe(10);
    expect(c.extraPerStudyDay).toBe(45); // 42 rounded up to 5
  });

  it("projects the finish from the last two weeks' pace", () => {
    // 700 min in 14 days = 50 a day; 8,000 left = 160 days.
    const c = catchUpPlan(plan({}), "2026-12-14", WEEKLY)!;
    expect(c.projectedFinish).toBe("2027-05-23");
    expect(c.finishesLate).toBe(false);
    const slow = catchUpPlan(
      plan({ recentMinutes: 140 }),
      "2026-12-14",
      WEEKLY,
    )!;
    expect(slow.finishesLate).toBe(true);
  });

  it("has no projection when nothing was done lately", () => {
    const c = catchUpPlan(plan({ recentMinutes: 0 }), "2026-12-14", WEEKLY)!;
    expect(c.projectedFinish).toBeNull();
    expect(c.finishesLate).toBe(true);
  });

  it("stays quiet on track, in review weeks or for a small gap", () => {
    expect(
      catchUpPlan(plan({ pace: "on-track" }), "2026-12-14", WEEKLY),
    ).toBeUndefined();
    expect(
      catchUpPlan(plan({ reviewing: true }), "2026-12-14", WEEKLY),
    ).toBeUndefined();
    expect(
      catchUpPlan(plan({ expectedMinutes: 2_050 }), "2026-12-14", WEEKLY),
    ).toBeUndefined();
  });
});
