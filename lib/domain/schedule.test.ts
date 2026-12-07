import { describe, expect, it } from "vitest";

import {
  budgetBetween,
  budgetMinutes,
  formatMinutes,
  planDay,
  reviewBufferDays,
  reviewStart,
  topicDoneMinutes,
  topicMinutes,
  weekdayIndex,
  type TopicWork,
} from "./schedule";

const DEFAULT_WEEK = [90, 90, 90, 90, 90, 180, 60];
const HOUR_A_DAY = [60, 60, 60, 60, 60, 60, 60];

function topic(id: string, extra: Partial<TopicWork> = {}): TopicWork {
  return {
    id,
    minutes: 144,
    hasCalculations: false,
    explanationSections: 4,
    sectionsRead: [],
    explanationRead: null,
    exercisesDone: null,
    quizPassed: null,
    ...extra,
  };
}

describe("topic minutes and budget", () => {
  it("adds 20% for review to the effort hours", () => {
    expect(topicMinutes("light")).toBe(108);
    expect(topicMinutes("medium")).toBe(144);
    expect(topicMinutes("heavy")).toBe(216);
  });

  it("numbers weekdays from Monday", () => {
    expect(weekdayIndex("2026-12-07")).toBe(0);
    expect(weekdayIndex("2026-12-12")).toBe(5);
    expect(weekdayIndex("2026-12-13")).toBe(6);
  });

  it("uses the weekday's budget and halves it in the holiday week", () => {
    expect(budgetMinutes("2026-12-12", DEFAULT_WEEK)).toBe(180);
    expect(budgetMinutes("2026-12-30", DEFAULT_WEEK)).toBe(90);
    expect(budgetMinutes("2026-12-31", DEFAULT_WEEK)).toBe(45);
    expect(budgetMinutes("2027-01-02", DEFAULT_WEEK)).toBe(90);
    expect(budgetMinutes("2027-01-08", DEFAULT_WEEK)).toBe(90);
  });

  it("sums a normal week to 11.5 hours", () => {
    expect(budgetBetween("2026-12-07", "2026-12-14", DEFAULT_WEEK)).toBe(690);
    expect(budgetBetween("2026-12-14", "2026-12-14", DEFAULT_WEEK)).toBe(0);
  });

  it("keeps at least a week, or 10% of the days, for final review", () => {
    expect(reviewBufferDays(30)).toBe(7);
    expect(reviewBufferDays(200)).toBe(20);
    expect(reviewBufferDays(-3)).toBe(7);
    expect(reviewStart("2027-03-01", "2027-04-10")).toBe("2027-04-03");
  });
});

describe("topicDoneMinutes", () => {
  const today = "2027-03-10";

  it("credits explanation sections as they are read", () => {
    const done = topicDoneMinutes(
      topic("a", { sectionsRead: ["2027-03-09", today] }),
      today,
    );
    // Explanation is half of a 144 min topic; 2 of 4 sections = 18 min each.
    expect(done).toEqual({ before: 18, today: 18 });
  });

  it("counts a finished explanation in full without section ticks", () => {
    const done = topicDoneMinutes(
      topic("a", { sectionsRead: [today], explanationRead: today }),
      today,
    );
    expect(done).toEqual({ before: 0, today: 72 });
  });

  it("splits calculation topics into three equal steps", () => {
    const done = topicDoneMinutes(
      topic("a", {
        hasCalculations: true,
        explanationRead: "2027-03-01",
        exercisesDone: "2027-03-02",
        quizPassed: today,
      }),
      today,
    );
    expect(done).toEqual({ before: 96, today: 48 });
  });

  it("ignores dates after today", () => {
    expect(
      topicDoneMinutes(topic("a", { quizPassed: "2027-03-11" }), today),
    ).toEqual({ before: 0, today: 0 });
  });
});

describe("planDay", () => {
  const ten = Array.from({ length: 10 }, (_, i) => topic(`t${i}`));

  it("spreads what's left over the study days before the review weeks", () => {
    const plan = planDay({
      today: "2027-03-01",
      start: "2027-03-01",
      weekly: HOUR_A_DAY,
      subjects: [{ id: "chem", deadline: "2027-04-10", topics: ten }],
    });
    const chem = plan.subjects[0];
    expect(chem.totalMinutes).toBe(1440);
    expect(chem.capacityMinutes).toBe(33 * 60);
    expect(chem.targetMinutes).toBe(44);
    expect(chem.targetTopics).toEqual([
      { id: "t0", finishes: false, done: false },
    ]);
    expect(chem.pace).toBe("on-track");
    expect(plan.overloaded).toBe(false);
    expect(plan.weeklyMinutesNeeded).toBe(315);
    expect(plan.fraction).toBe(0);
  });

  it("keeps the target fixed as today's work gets done", () => {
    const morning = planDay({
      today: "2027-03-01",
      start: "2027-03-01",
      weekly: HOUR_A_DAY,
      subjects: [{ id: "chem", deadline: "2027-04-10", topics: ten }],
    });
    const worked = [
      topic("t0", { sectionsRead: ["2027-03-01", "2027-03-01"] }),
      ...ten.slice(1),
    ];
    const evening = planDay({
      today: "2027-03-01",
      start: "2027-03-01",
      weekly: HOUR_A_DAY,
      subjects: [{ id: "chem", deadline: "2027-04-10", topics: worked }],
    });
    expect(evening.targetMinutes).toBe(morning.targetMinutes);
    expect(evening.doneTodayMinutes).toBe(36);
    expect(evening.fraction).toBeCloseTo(36 / 44);

    const finished = planDay({
      today: "2027-03-01",
      start: "2027-03-01",
      weekly: HOUR_A_DAY,
      subjects: [
        {
          id: "chem",
          deadline: "2027-04-10",
          topics: [
            topic("t0", {
              explanationRead: "2027-03-01",
              quizPassed: "2027-03-01",
            }),
            ...ten.slice(1),
          ],
        },
      ],
    });
    expect(finished.subjects[0].targetTopics).toEqual([
      { id: "t0", finishes: false, done: true },
    ]);
    expect(finished.fraction).toBe(1);
  });

  it("lists every topic the target reaches, in order", () => {
    const plan = planDay({
      today: "2027-03-01",
      start: "2027-03-01",
      weekly: HOUR_A_DAY,
      subjects: [{ id: "chem", deadline: "2027-03-12", topics: ten }],
    });
    // 4 study days left for 1440 min: the whole day's 60 min and more.
    const chem = plan.subjects[0];
    expect(chem.targetMinutes).toBe(360);
    expect(chem.targetTopics.map((t) => t.finishes)).toEqual([
      true,
      true,
      false,
    ]);
    expect(plan.overloaded).toBe(true);
  });

  it("shares the day between both subjects", () => {
    const plan = planDay({
      today: "2027-03-01",
      start: "2027-03-01",
      weekly: HOUR_A_DAY,
      subjects: [
        { id: "chem", deadline: "2027-04-10", topics: ten.slice(0, 5) },
        { id: "bio", deadline: "2027-04-10", topics: ten },
      ],
    });
    const [chem, bio] = plan.subjects;
    expect(chem.targetMinutes).toBe(22);
    expect(bio.targetMinutes).toBe(44);
    expect(plan.targetMinutes).toBe(66);
    expect(plan.load).toBeCloseTo(2160 / 1980);
  });

  it("notices when the learner is behind or ahead of the planned pace", () => {
    const behind = planDay({
      today: "2027-03-15",
      start: "2027-03-01",
      weekly: HOUR_A_DAY,
      subjects: [{ id: "chem", deadline: "2027-04-10", topics: ten }],
    });
    expect(behind.subjects[0].pace).toBe("behind");

    const done = ten.map((t, i) =>
      i < 5
        ? topic(t.id, {
            explanationRead: "2027-03-02",
            quizPassed: "2027-03-02",
          })
        : t,
    );
    const ahead = planDay({
      today: "2027-03-15",
      start: "2027-03-01",
      weekly: HOUR_A_DAY,
      subjects: [{ id: "chem", deadline: "2027-04-10", topics: done }],
    });
    expect(ahead.subjects[0].pace).toBe("ahead");
  });

  it("gives no new-topic target once everything is done", () => {
    const all = ten.map((t) =>
      topic(t.id, { explanationRead: "2027-03-02", quizPassed: "2027-03-02" }),
    );
    const plan = planDay({
      today: "2027-03-05",
      start: "2027-03-01",
      weekly: HOUR_A_DAY,
      subjects: [{ id: "chem", deadline: "2027-04-10", topics: all }],
    });
    expect(plan.subjects[0].targetMinutes).toBe(0);
    expect(plan.subjects[0].targetTopics).toEqual([]);
    expect(plan.load).toBe(0);
    expect(plan.fraction).toBe(0);
  });

  it("asks for everything left once the review weeks have started", () => {
    const plan = planDay({
      today: "2027-04-05",
      start: "2027-03-01",
      weekly: HOUR_A_DAY,
      subjects: [{ id: "chem", deadline: "2027-04-10", topics: ten }],
    });
    const chem = plan.subjects[0];
    expect(chem.reviewing).toBe(true);
    expect(chem.capacityMinutes).toBe(0);
    expect(chem.targetMinutes).toBe(1440);
    expect(plan.overloaded).toBe(true);
    expect(plan.weeklyMinutesNeeded).toBeNull();
  });
});

describe("formatMinutes", () => {
  it("reads naturally", () => {
    expect(formatMinutes(0)).toBe("0 min");
    expect(formatMinutes(44.4)).toBe("44 min");
    expect(formatMinutes(60)).toBe("1 h");
    expect(formatMinutes(95)).toBe("1 h 35 min");
  });
});
