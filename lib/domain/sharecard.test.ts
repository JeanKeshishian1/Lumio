import { describe, expect, it } from "vitest";

import { addDays } from "./dates";
import { cheerFor, shareCard, weekRange } from "./sharecard";

const week = { start: "2026-12-07", end: "2026-12-13" };
const days = Array.from({ length: 7 }, (_, i) => ({
  date: addDays(week.start, i),
  counted: i % 2 === 0,
}));

describe("weekRange", () => {
  it("writes the month once within a month", () => {
    expect(weekRange("2026-12-07", "2026-12-13")).toBe("7 – 13 Dec 2026");
  });
  it("writes both months across months", () => {
    expect(weekRange("2026-11-30", "2026-12-06")).toBe("30 Nov – 6 Dec 2026");
  });
  it("writes both years across New Year", () => {
    expect(weekRange("2026-12-28", "2027-01-03")).toBe(
      "28 Dec 2026 – 3 Jan 2027",
    );
  });
});

describe("shareCard", () => {
  it("sums up the week", () => {
    const card = shareCard({
      week,
      studyMinutes: 270,
      topicsCompleted: 3,
      activeDays: 4,
      quizzes: 5,
      averageScore: 0.84,
      bestStreak: 1,
      days,
    });
    expect(card.range).toBe("7 – 13 Dec 2026");
    expect(card.hero).toBe("4 h 30 min");
    expect(card.stats).toEqual([
      { label: "Topics finished", value: "3" },
      { label: "Days studied", value: "4 of 7" },
      { label: "Quizzes", value: "5 · 84%" },
      { label: "Best streak", value: "1 day" },
    ]);
    expect(card.days.map((d) => d.letter).join("")).toBe("MTWTFSS");
    expect(card.days[0].counted).toBe(true);
    expect(card.fileName).toBe("papatya-week-2026-12-07.png");
  });

  it("shows a quiz count alone without quizzes", () => {
    const card = shareCard({
      week,
      studyMinutes: 0,
      topicsCompleted: 0,
      activeDays: 0,
      quizzes: 0,
      averageScore: null,
      bestStreak: 12,
      days,
    });
    expect(card.stats[2].value).toBe("0");
    expect(card.stats[3].value).toBe("12 days");
    expect(card.hero).toBe("0 min");
  });
});

describe("cheerFor", () => {
  it("matches the week", () => {
    expect(cheerFor(7, 0)).toContain("Seven");
    expect(cheerFor(0, 0)).toContain("rest");
    expect(cheerFor(2, 4)).toContain("petals");
  });
});
