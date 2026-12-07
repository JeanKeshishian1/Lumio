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
