import { toPercent } from "@/lib/domain/progress";

/**
 * A round progress ring (Today's daily goal, PLAN 3.8). `label` names it
 * for screen readers; the percentage sits in the middle.
 */
export function GoalRing({
  fraction,
  label,
  size = 96,
}: {
  fraction: number;
  label: string;
  size?: number;
}) {
  const percent = toPercent(fraction);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="10"
          className="stroke-surface-sunken"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - Math.min(fraction, 1))}
          className="stroke-accent transition-[stroke-dashoffset] duration-700 motion-reduce:transition-none"
        />
      </svg>
      <span className="text-accent-strong absolute inset-0 flex items-center justify-center font-serif text-xl font-semibold">
        {percent}%
      </span>
    </div>
  );
}
