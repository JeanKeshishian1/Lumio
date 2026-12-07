import type { DayActivity } from "@/lib/domain/activity";
import { weekdayIndex, WEEKDAYS } from "@/lib/domain/schedule";

function dayLabel(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(`${date}T00:00:00Z`));
}

const things = (n: number) => `${n} thing${n === 1 ? "" : "s"} done`;

/**
 * Things done per day lately (PLAN 3.9): one bar per day, today last.
 * Hover shows the day's count; the table below has every value.
 */
export function ActivityChart({ days }: { days: DayActivity[] }) {
  const max = Math.max(...days.map((d) => d.count), 1);
  const active = days.filter((d) => d.count > 0).length;
  const total = days.reduce((sum, d) => sum + d.count, 0);
  const peak = days.reduce((best, d) => (d.count > best.count ? d : best), {
    date: "",
    count: 0,
  });

  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="font-serif text-xl font-semibold">
          Your last {days.length} days
        </h2>
        <p className="text-muted text-sm">
          Active on {active} of {days.length} days · {things(total)}
        </p>
      </div>
      <div
        aria-hidden="true"
        className="border-border flex h-32 items-end gap-0.5 border-b"
      >
        {days.map((day, i) => {
          const isToday = i === days.length - 1;
          const showValue =
            day.count > 0 && (isToday || day.date === peak.date);
          return (
            <div
              key={day.date}
              className="group relative flex h-full flex-1 flex-col items-center justify-end"
            >
              <span className="bg-text text-surface pointer-events-none absolute -top-8 z-10 rounded-lg px-2 py-1 text-xs font-semibold whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100">
                {dayLabel(day.date)}: {day.count}
              </span>
              {showValue ? (
                <span className="text-muted text-xs font-semibold">
                  {day.count}
                </span>
              ) : null}
              <div
                className={`w-full max-w-6 rounded-t ${
                  day.count > 0 ? "bg-accent" : "bg-border"
                }`}
                style={{
                  height: day.count > 0 ? `${(day.count / max) * 85}%` : 2,
                }}
              />
            </div>
          );
        })}
      </div>
      <div aria-hidden="true" className="-mt-2 flex gap-0.5">
        {days.map((day, i) => (
          <span
            key={day.date}
            className="text-muted flex-1 text-center text-xs"
          >
            {i === days.length - 1
              ? "Today"
              : i % 2 === (days.length - 1) % 2
                ? WEEKDAYS[weekdayIndex(day.date)].slice(0, 2)
                : ""}
          </span>
        ))}
      </div>
      <details className="text-sm">
        <summary className="text-accent-strong min-h-11 cursor-pointer content-center font-semibold">
          Show as a table
        </summary>
        <table className="mt-2 w-full">
          <caption className="sr-only">Things done per day</caption>
          <thead>
            <tr className="text-muted text-left">
              <th scope="col" className="py-1 font-semibold">
                Day
              </th>
              <th scope="col" className="py-1 text-right font-semibold">
                Things done
              </th>
            </tr>
          </thead>
          <tbody>
            {[...days].reverse().map((day) => (
              <tr key={day.date} className="border-border border-t">
                <td className="py-1">{dayLabel(day.date)}</td>
                <td className="py-1 text-right tabular-nums">{day.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
