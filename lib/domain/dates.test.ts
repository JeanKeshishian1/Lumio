import { describe, expect, it } from "vitest";

import { addDays, localDate, localHour } from "./dates";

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
