import { bossHealth, bossLine, type Boss as BossData } from "@/lib/domain/boss";

import { Boss, type BossMood } from "./Boss";

/**
 * The boss above an exam's questions (PLAN 3.14): its health bar drops by
 * one point on every right answer, and it talks back after each answer.
 */
export function BossBattle({
  boss,
  right,
  answered,
  asked,
  last,
}: {
  boss: BossData;
  right: number;
  answered: number;
  asked: number;
  /** The answer just checked, if any. */
  last?: "right" | "wrong";
}) {
  const health = bossHealth(right, answered, asked);
  const mood: BossMood = health.defeated
    ? "defeated"
    : last === "right"
      ? "hurt"
      : last === "wrong"
        ? "taunt"
        : "idle";
  const line = health.defeated
    ? boss.defeat
    : last === "right"
      ? bossLine(boss.hurt, answered)
      : last === "wrong"
        ? bossLine(boss.taunts, answered)
        : answered === 0
          ? boss.intro
          : undefined;
  return (
    <section
      aria-label={`Boss battle: ${boss.name}`}
      className="rounded-card bg-surface shadow-card flex items-center gap-4 p-4"
    >
      <div
        // A fresh key replays the shake on each hit.
        key={`${answered}-${last ?? ""}`}
        className={last === "right" ? "answer-wrong" : undefined}
      >
        <Boss
          look={boss.look}
          tint={boss.tint}
          mood={mood}
          size={88}
          label={`${boss.name}, ${health.defeated ? "defeated" : mood === "hurt" ? "hit" : "ready to fight"}`}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="leading-tight">
          <span className="font-bold">{boss.name}</span>{" "}
          <span className="text-muted text-sm">{boss.epithet}</span>
        </p>
        <div
          role="meter"
          aria-label={`${boss.name}'s health`}
          aria-valuemin={0}
          aria-valuemax={health.max}
          aria-valuenow={health.hp}
          aria-valuetext={`${health.hp} of ${health.max} hit points`}
          className="bg-surface-sunken h-3 overflow-hidden rounded-full"
        >
          <div
            className="bg-danger h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${health.fraction * 100}%` }}
          />
        </div>
        <p className="text-muted flex justify-between text-xs font-semibold tabular-nums">
          <span>
            HP {health.hp} / {health.max}
          </span>
          <span>
            {health.defeated
              ? "Defeated!"
              : health.escaped
                ? "Out of reach this round"
                : `${health.hp} right ${health.hp === 1 ? "answer" : "answers"} to win`}
          </span>
        </p>
        {line ? (
          <p aria-live="polite" className="text-sm italic">
            “{line}”
          </p>
        ) : null}
      </div>
    </section>
  );
}
