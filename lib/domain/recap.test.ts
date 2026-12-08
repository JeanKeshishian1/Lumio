import { describe, expect, it } from "vitest";

import {
  buildRecap,
  recapCardDue,
  recapHeadline,
  recapWeek,
  weekOf,
} from "./recap";
import type { TopicWork } from "./schedule";

const WEEKLY = [90, 90, 90, 90, 90, 180, 60];

function topic(id: string, over: Partial<TopicWork> = {}): TopicWork {
  return {
    id,
    minutes: 120,
    hasCalculations: false,
    explanationSections: 2,
    sectionsRead: [],
    explanationRead: null,
    exercisesDone: null,
    quizPassed: null,
    ...over,
  };
}

describe("weeks", () => {
  it("runs Monday to Sunday", () => {
    expect(weekOf("2026-12-09")).toEqual({
      start: "2026-12-07",
      end: "2026-12-13",
    });
  });

  it("shows this week on Sunday and last week on Monday", () => {
    expect(recapWeek("2026-12-13").start).toBe("2026-12-07");
    expect(recapWeek("2026-12-14").start).toBe("2026-12-07");
    expect(recapWeek("2026-12-19").start).toBe("2026-12-07");
    expect(recapWeek("2026-12-20").start).toBe("2026-12-14");
  });
});

describe("recapCardDue", () => {
  it("shows from Sunday evening through Monday", () => {
    expect(recapCardDue("2026-12-13", 18)).toBe(false);
    expect(recapCardDue("2026-12-13", 19)).toBe(true);
    expect(recapCardDue("2026-12-14", 8)).toBe(true);
    expect(recapCardDue("2026-12-15", 8)).toBe(false);
  });
});

describe("buildRecap", () => {
  const week = weekOf("2026-12-07");
  const recap = buildRecap({
    week,
    timeZone: "Europe/Oslo",
    weekly: WEEKLY,
    subjects: [
      {
        id: "bio",
        deadline: "2027-07-25",
        topics: [
          // Read this week (60 of its 120 min), quiz passed next week.
          topic("bio.botany.t01", {
            explanationRead: "2026-12-08",
            quizPassed: "2026-12-15",
          }),
          // Done last week: not counted.
          topic("bio.botany.t02", { explanationRead: "2026-12-06" }),
        ],
      },
      {
        id: "chem",
        deadline: "2027-07-24",
        topics: [
          topic("chem.general.t01", {
            explanationRead: "2026-12-09",
            quizPassed: "2026-12-13",
          }),
        ],
      },
    ],
    completed: [
      ["chem.general.t01", "2026-12-13T18:00:00Z"],
      ["bio.botany.t02", "2026-12-06T10:00:00Z"],
    ],
    quizzes: [
      { at: "2026-12-08T10:00:00Z", score: 0.5 },
      { at: "2026-12-13T22:30:00Z", score: 1 }, // 23:30 Sunday in Oslo
      { at: "2026-12-13T23:30:00Z", score: 0 }, // already Monday in Oslo
    ],
    focus: [{ at: "2026-12-10T12:00:00Z", minutes: 25 }],
    countedDays: new Set(["2026-12-08", "2026-12-09", "2026-12-13"]),
  });

  it("adds up study time from finished steps", () => {
    expect(recap.bySubject).toEqual({ bio: 60, chem: 120 });
    expect(recap.studyMinutes).toBe(180);
    expect(recap.plannedMinutes).toBe(690);
  });

  it("counts quizzes, topics and focus in the learner's week", () => {
    expect(recap.quizzes).toBe(2);
    expect(recap.averageScore).toBe(0.75);
    expect(recap.topicsCompleted).toEqual(["chem.general.t01"]);
    expect(recap.focusSessions).toBe(1);
    expect(recap.focusMinutes).toBe(25);
    expect(recap.activeDays).toBe(3);
    expect(recap.days.map((d) => d.counted)).toEqual([
      false,
      true,
      true,
      false,
      false,
      false,
      true,
    ]);
  });

  it("writes a short headline", () => {
    expect(recapHeadline(recap)).toBe(
      "3 h of study, 1 topic finished, 3 of 7 days.",
    );
    expect(recapHeadline({ ...recap, activeDays: 0 })).toBe(
      "A quiet week. A fresh one starts tomorrow.",
    );
  });
});
