import Link from "next/link";

import type { ProgressOverview } from "@/lib/learn/progress";

/**
 * Missed questions per section (PLAN 3.9): a bar for the ones still open,
 * with how many review has already mastered. Each row opens the notebook.
 */
export function MistakesBySection({
  sections,
}: {
  sections: ProgressOverview["mistakes"];
}) {
  const max = Math.max(...sections.map((s) => s.open), 1);
  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="font-serif text-xl font-semibold">
          Mistakes by section
        </h2>
        <p className="text-muted text-sm">
          Missed questions still to master. Review turns them into wins.
        </p>
      </div>
      {sections.length === 0 ? (
        <p className="text-sm">No mistakes yet. Lovely!</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {sections.map((s) => (
            <li key={s.sectionId}>
              <Link
                href={`/review/mistakes?scope=${s.sectionId}`}
                className="hover:bg-surface-sunken -mx-2 flex min-h-11 flex-col justify-center gap-1 rounded-2xl px-2 py-2"
              >
                <span className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-semibold">{s.title}</span>
                  <span className="text-muted tabular-nums">
                    {s.open} open
                    {s.mastered ? ` · ${s.mastered} mastered` : ""}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="bg-surface-sunken block h-2 w-full overflow-hidden rounded-full"
                >
                  <span
                    className="bg-accent block h-full rounded-full"
                    style={{ width: `${(s.open / max) * 100}%` }}
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
