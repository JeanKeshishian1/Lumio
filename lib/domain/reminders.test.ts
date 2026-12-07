import { describe, expect, it } from "vitest";

import {
  MIN_GAP_MINUTES,
  clockMinutes,
  pickReminderTimes,
  streakSaverDue,
} from "./reminders";

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

describe("pickReminderTimes", () => {
  const start = clockMinutes("09:00");
  const end = clockMinutes("21:00");

  it("picks times in the window, sorted and 90+ minutes apart", () => {
    for (let seed = 1; seed < 200; seed += 1) {
      const times = pickReminderTimes(start, end, 3, seeded(seed));
      expect(times).toHaveLength(3);
      expect(times[0]).toBeGreaterThanOrEqual(start);
      expect(times[2]).toBeLessThan(end);
      expect(times[1] - times[0]).toBeGreaterThanOrEqual(MIN_GAP_MINUTES);
      expect(times[2] - times[1]).toBeGreaterThanOrEqual(MIN_GAP_MINUTES);
    }
  });

  it("varies from day to day", () => {
    const a = pickReminderTimes(start, end, 3, seeded(1));
    const b = pickReminderTimes(start, end, 3, seeded(2));
    expect(a).not.toEqual(b);
  });

  it("fits fewer when the window is short", () => {
    expect(pickReminderTimes(600, 700, 3, seeded(3))).toHaveLength(2);
    expect(pickReminderTimes(600, 600, 3, seeded(3))).toEqual([]);
    expect(pickReminderTimes(start, end, 0, seeded(3))).toEqual([]);
  });

  it("reaches both ends of the window", () => {
    expect(pickReminderTimes(start, end, 3, () => 0)).toEqual([540, 630, 720]);
    expect(pickReminderTimes(start, end, 3, () => 0.999999)).toEqual([
      1079, 1169, 1259,
    ]);
  });
});

describe("streakSaverDue", () => {
  it("nudges once after 21:00 when nothing counted", () => {
    expect(streakSaverDue(21 * 60, false, false)).toBe(true);
    expect(streakSaverDue(20 * 60 + 59, false, false)).toBe(false);
    expect(streakSaverDue(22 * 60, true, false)).toBe(false);
    expect(streakSaverDue(22 * 60, false, true)).toBe(false);
  });
});
