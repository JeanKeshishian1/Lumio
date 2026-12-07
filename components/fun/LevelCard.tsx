import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Level } from "@/lib/domain/xp";

/** Level, XP and the way to the next level (PLAN 3.7). */
export function LevelCard({ xp, level }: { xp: number; level: Level }) {
  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col gap-3 p-6">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-serif text-4xl font-semibold">Level {level.level}</p>
        <p className="text-muted text-sm font-semibold">{xp} XP</p>
      </div>
      <ProgressBar
        fraction={level.into / level.span}
        label={`Level ${level.level} progress`}
      />
      <p className="text-muted text-sm">
        {level.span - level.into} XP to level {level.level + 1}
      </p>
    </section>
  );
}
