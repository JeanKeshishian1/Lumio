import { toPercent } from "@/lib/domain/progress";

/**
 * A soft, rounded progress bar. `label` names what it measures for screen
 * readers (e.g. "Botany progress"); the percentage is announced with it.
 */
export function ProgressBar({
  fraction,
  label,
  size = "md",
}: {
  fraction: number;
  label: string;
  size?: "sm" | "md";
}) {
  const percent = toPercent(fraction);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={`bg-surface-sunken w-full overflow-hidden rounded-full ${
        size === "sm" ? "h-1.5" : "h-2.5"
      }`}
    >
      <div
        className="bg-accent h-full rounded-full transition-[width] duration-500"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
