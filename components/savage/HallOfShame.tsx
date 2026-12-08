import type { SavageLines } from "@/lib/savage/lines";
import type { ShameTrigger } from "@/lib/domain/shame";

/**
 * Savage mode's fake achievements (PLAN 3.12), on Me under the badges.
 * Earned ones are listed; the rest are only counted.
 */
export function HallOfShame({
  achievements,
  earned,
}: {
  achievements: SavageLines["achievements"];
  earned: ReadonlySet<ShameTrigger>;
}) {
  const got = achievements.filter((a) => earned.has(a.when));
  const left = achievements.length - got.length;
  return (
    <section aria-labelledby="shame" className="flex flex-col gap-3">
      <h2
        id="shame"
        className="flex items-baseline justify-between text-lg font-bold"
      >
        <span>
          <span aria-hidden="true">🌶️ </span>Hall of shame
        </span>
        <span className="text-muted text-sm font-semibold">
          {got.length} of {achievements.length}
        </span>
      </h2>
      {got.length === 0 ? (
        <p className="text-muted">Nothing shameful yet. Papatya is watching.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {got.map((a) => (
            <li
              key={`${a.when}:${a.title}`}
              className="rounded-card bg-danger-soft flex flex-col gap-1 p-4"
            >
              <span className="font-bold">{a.title}</span>
              <span className="text-sm">{a.text}</span>
            </li>
          ))}
        </ul>
      )}
      {left > 0 && got.length > 0 ? (
        <p className="text-muted text-sm">
          {left} more to unlock. Papatya believes in you.
        </p>
      ) : null}
    </section>
  );
}
