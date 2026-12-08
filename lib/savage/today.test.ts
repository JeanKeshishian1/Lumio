import { describe, expect, it } from "vitest";
import { savageLines } from "@/content/savage-lines";
import type { SavageLines } from "./lines";
import { todayRoast } from "./today";

const lines: SavageLines = {
  ...savageLines,
  nicknames: ["esh"],
  insideJokes: [],
  studiedToday: ["done"],
  freezeUsed: ["froze, {freezes} left"],
  streakDead: ["dead"],
  nothingYet: ["nothing, {days} days"],
};
const streak = {
  todayCounted: false,
  yesterday: "active" as const,
  shown: 4,
  longest: 4,
  freezesLeft: 1,
};
const r = () => 0;

describe("todayRoast", () => {
  it("nags, wilting, while nothing counts today", () => {
    expect(todayRoast(lines, streak, r)).toEqual({
      line: "nothing, 4 days",
      wilting: true,
    });
  });

  it("is backhanded once today counts", () => {
    expect(todayRoast(lines, { ...streak, todayCounted: true }, r)).toEqual({
      line: "done",
      wilting: false,
    });
  });

  it("brings up the freeze the day after", () => {
    expect(todayRoast(lines, { ...streak, yesterday: "frozen" }, r)?.line).toBe(
      "froze, 1 left",
    );
  });

  it("mourns a lost streak", () => {
    expect(
      todayRoast(lines, { ...streak, yesterday: "missed", shown: 0 }, r),
    ).toEqual({ line: "dead", wilting: true });
  });

  it("stays quiet when a group has nothing that fits", () => {
    expect(
      todayRoast(lines, { ...streak, shown: 0, longest: 0 }, r),
    ).toBeUndefined();
  });
});

describe("savagePush", () => {
  it("roasts with the right group and title", async () => {
    const { savagePush } = await import("./push");
    expect(savagePush(lines, "saver", () => 0, 3)?.title).toBe(
      "Papatya is wilting 🥀",
    );
    expect(
      savagePush({ ...lines, recapReady: [] }, "recap", () => 0),
    ).toBeUndefined();
  });
});

describe("recapRoast", () => {
  it("judges the week by its plan", async () => {
    const { recapRoast } = await import("./recap");
    const judged = {
      ...lines,
      recapGoodWeek: ["good"],
      recapSlowWeek: ["slow"],
      recapEmptyWeek: ["empty"],
    };
    const r0 = () => 0;
    const week = { studyMinutes: 300, plannedMinutes: 300, activeDays: 5 };
    expect(recapRoast(judged, week, r0)).toBe("good");
    expect(recapRoast(judged, { ...week, studyMinutes: 100 }, r0)).toBe("slow");
    expect(
      recapRoast(judged, { ...week, studyMinutes: 0, activeDays: 0 }, r0),
    ).toBe("empty");
  });
});
