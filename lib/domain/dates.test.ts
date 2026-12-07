import { describe, expect, it } from "vitest";

import {
  addDays,
  localDate,
  localHour,
  localMinutes,
  localTimeToInstant,
} from "./dates";

describe("localDate", () => {
  it("is the day in the learner's zone, not UTC", () => {
    // 23:30 UTC on 31 Dec is already 1 Jan in Oslo (UTC+1).
    const now = new Date("2026-12-31T23:30:00Z");
    expect(localDate(now, "Europe/Oslo")).toBe("2027-01-01");
    expect(localDate(now, "UTC")).toBe("2026-12-31");
  });

  it("follows daylight saving time", () => {
    // Oslo is UTC+2 in summer: 22:30 UTC is 00:30 the next day.
    expect(localDate(new Date("2027-07-10T22:30:00Z"), "Europe/Oslo")).toBe(
      "2027-07-11",
    );
    // ...and UTC+1 in winter: 22:30 UTC is still 23:30 the same day.
    expect(localDate(new Date("2027-01-10T22:30:00Z"), "Europe/Oslo")).toBe(
      "2027-01-10",
    );
  });
});

describe("addDays", () => {
  it("crosses months, years and leap days", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
  });

  it("ignores the DST change, which only moves clocks", () => {
    expect(addDays("2027-03-27", 1)).toBe("2027-03-28");
    expect(addDays("2027-03-28", 1)).toBe("2027-03-29");
  });
});

describe("localHour", () => {
  it("reads the learner's clock", () => {
    expect(localHour(new Date("2027-01-10T22:30:00Z"), "Europe/Oslo")).toBe(23);
    expect(localHour(new Date("2027-07-10T22:30:00Z"), "Europe/Oslo")).toBe(0);
  });
});

describe("localTimeToInstant", () => {
  it("turns the learner's clock time into UTC", () => {
    expect(
      localTimeToInstant("2027-01-10", 9 * 60, "Europe/Oslo").toISOString(),
    ).toBe("2027-01-10T08:00:00.000Z");
    expect(
      localTimeToInstant("2027-07-10", 9 * 60, "Europe/Oslo").toISOString(),
    ).toBe("2027-07-10T07:00:00.000Z");
  });

  it("handles the DST change days", () => {
    // 28 Mar 2027: clocks jump 02:00 → 03:00 in Oslo.
    expect(
      localTimeToInstant("2027-03-28", 10 * 60, "Europe/Oslo").toISOString(),
    ).toBe("2027-03-28T08:00:00.000Z");
    // 31 Oct 2027: clocks fall back 03:00 → 02:00.
    expect(
      localTimeToInstant("2027-10-31", 20 * 60, "Europe/Oslo").toISOString(),
    ).toBe("2027-10-31T19:00:00.000Z");
    // A time in the spring gap still lands on that day.
    const gap = localTimeToInstant("2027-03-28", 2 * 60 + 30, "Europe/Oslo");
    expect(localDate(gap, "Europe/Oslo")).toBe("2027-03-28");
  });
});

describe("localMinutes", () => {
  it("counts minutes since the learner's midnight", () => {
    expect(localMinutes(new Date("2027-01-10T20:05:00Z"), "Europe/Oslo")).toBe(
      21 * 60 + 5,
    );
  });
});
