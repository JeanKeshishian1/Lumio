import Link from "next/link";

/** "N items due" with Start review (PLAN 3.8). Quiet when nothing's due. */
export function ReviewDueCard({
  questions,
  cards,
}: {
  questions: number;
  cards: number;
}) {
  const total = questions + cards;
  const parts = [
    questions ? `${questions} question${questions === 1 ? "" : "s"}` : "",
    cards ? `${cards} card${cards === 1 ? "" : "s"}` : "",
  ].filter(Boolean);
  return (
    <section className="rounded-card bg-surface shadow-card flex items-center gap-4 p-6">
      <p className="text-accent-strong font-serif text-4xl font-semibold">
        {total}
      </p>
      <div className="flex flex-1 flex-col">
        <p className="font-bold">
          {total === 1 ? "review item due" : "review items due"}
        </p>
        <p className="text-muted text-sm">
          {total ? parts.join(" · ") : "All clear for today."}
        </p>
      </div>
      {total ? (
        <Link
          href={questions ? "/review/questions" : "/review/flashcards"}
          className="bg-accent text-accent-contrast inline-flex min-h-11 items-center justify-center rounded-full px-5 font-bold"
        >
          Start review
        </Link>
      ) : null}
    </section>
  );
}
