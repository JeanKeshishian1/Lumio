/**
 * Learning days (CLAUDE.md, Time): a "local date" is a YYYY-MM-DD day in
 * the learner's IANA time zone, so midnight is always the learner's
 * midnight. Pure: the caller passes the instant and the zone.
 */
export type LocalDate = string;

/** The learner's calendar day at instant `now` in `timeZone`. */
export function localDate(now: Date, timeZone: string): LocalDate {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** The day `days` after `date` (negative goes back). */
export function addDays(date: LocalDate, days: number): LocalDate {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** The hour (0–23) on the learner's clock at instant `now`. */
export function localHour(now: Date, timeZone: string): number {
  const hour = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    hourCycle: "h23",
  }).format(now);
  return Number(hour);
}

/** Minutes the zone is ahead of UTC at instant `at` (Oslo winter: 60). */
function zoneOffsetMinutes(at: Date, timeZone: string): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    })
      .formatToParts(at)
      .map((p) => [p.type, Number(p.value)]),
  );
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  return Math.round((asUtc - Math.floor(at.getTime() / 1000) * 1000) / 60_000);
}

/**
 * The instant at `minutes` past midnight on local `date` in `timeZone`.
 * In the spring-forward gap the clock time doesn't exist; it lands just
 * after the jump (02:30 becomes 03:30).
 */
export function localTimeToInstant(
  date: LocalDate,
  minutes: number,
  timeZone: string,
): Date {
  const [y, m, d] = date.split("-").map(Number);
  const wall = Date.UTC(y, m - 1, d, 0, minutes);
  let instant = wall - zoneOffsetMinutes(new Date(wall), timeZone) * 60_000;
  // Recheck with the offset at the result, in case DST changed in between.
  instant = wall - zoneOffsetMinutes(new Date(instant), timeZone) * 60_000;
  return new Date(instant);
}

/** Minutes after the learner's local midnight at instant `now`. */
export function localMinutes(now: Date, timeZone: string): number {
  const [hour, minute] = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(now)
    .split(":")
    .map(Number);
  return hour * 60 + minute;
}
