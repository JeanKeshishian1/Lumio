import type { Metadata } from "next";
import Link from "next/link";

import { Markdown } from "@/components/content/Markdown";
import { PageHeader } from "@/components/shell/PageHeader";
import { getSyllabus } from "@/lib/content";
import { getMistakes } from "@/lib/learn/review";
import { readScope } from "@/lib/learn/scope";
import { givenAnswer, rightAnswer } from "@/lib/quiz/describe";

export const metadata: Metadata = { title: "Mistakes notebook · Lumio" };

/**
 * The mistakes notebook (PLAN 3.4): every missed question with the
 * learner's answer, the right one and why, filterable by subject and
 * section, with a Mastered badge once review clears it.
 */
export default async function MistakesPage({
  searchParams,
}: PageProps<"/review/mistakes">) {
  const scope = readScope((await searchParams).scope);
  const mistakes = await getMistakes(scope);
  const open = mistakes.filter((m) => !m.item.masteredAt).length;
  const subject = scope?.split(".")[0];
  const subjects = getSyllabus().subjects;
  const sections = subjects.find((s) => s.id === subject)?.sections ?? [];

  return (
    <>
      <Link
        href="/review"
        className="text-accent-strong -ml-2 inline-flex min-h-11 w-fit items-center rounded-full px-2 font-semibold"
      >
        ← Review
      </Link>
      <PageHeader title="Mistakes notebook">
        Every miss is a step toward getting it right.
      </PageHeader>

      <nav aria-label="Filter by subject" className="flex flex-wrap gap-2">
        <Chip href="/review/mistakes" active={!scope}>
          All
        </Chip>
        {subjects.map((s) => (
          <Chip
            key={s.id}
            href={`/review/mistakes?scope=${s.id}`}
            active={subject === s.id}
          >
            {s.title}
          </Chip>
        ))}
      </nav>
      {sections.length > 0 ? (
        <nav aria-label="Filter by section" className="flex flex-wrap gap-2">
          {sections.map((s) => (
            <Chip
              key={s.id}
              href={`/review/mistakes?scope=${s.id}`}
              active={scope === s.id}
              small
            >
              {s.title}
            </Chip>
          ))}
        </nav>
      ) : null}

      {open > 0 ? (
        <Link
          href={`/review/questions?from=notebook${scope ? `&scope=${scope}` : ""}`}
          className="bg-accent text-accent-contrast flex min-h-11 items-center justify-center rounded-full px-6 font-bold"
        >
          Review {open === 1 ? "this one" : `these ${open}`}
        </Link>
      ) : null}

      {mistakes.length === 0 ? (
        <section className="rounded-card bg-accent-soft flex flex-col gap-2 p-6">
          <p className="text-accent-strong text-sm font-semibold">
            Nothing here yet
          </p>
          <p>Questions you miss in any quiz will show up here.</p>
        </section>
      ) : (
        <ul className="flex flex-col gap-4">
          {mistakes.map(({ question, from, item }) => {
            const yours = givenAnswer(question, item.lastWrongGiven);
            return (
              <li
                key={question.id}
                className="rounded-card bg-surface shadow-card flex flex-col gap-3 p-5"
              >
                <p className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted font-semibold">{from}</span>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
                      item.masteredAt
                        ? "bg-success-soft text-success"
                        : "bg-surface-sunken text-muted"
                    }`}
                  >
                    {item.masteredAt
                      ? "Mastered"
                      : item.dueOn
                        ? `Back on ${formatDay(item.dueOn)}`
                        : "To review"}
                  </span>
                </p>
                <div className="font-semibold">
                  <Markdown source={question.prompt} />
                </div>
                {yours ? (
                  <Answer label="Your answer" lines={yours} tone="danger" />
                ) : null}
                <Answer
                  label="Right answer"
                  lines={rightAnswer(question)}
                  tone="success"
                />
                <div className="text-muted text-sm">
                  <Markdown source={question.explanation} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function Chip({
  href,
  active,
  small,
  children,
}: {
  href: string;
  active: boolean;
  small?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-11 items-center rounded-full px-4 font-semibold ${
        small ? "text-sm" : ""
      } ${
        active
          ? "bg-accent text-accent-contrast"
          : "bg-surface text-text shadow-card"
      }`}
    >
      {children}
    </Link>
  );
}

function Answer({
  label,
  lines,
  tone,
}: {
  label: string;
  lines: string[];
  tone: "success" | "danger";
}) {
  return (
    <div
      className={`flex flex-col gap-1 rounded-2xl p-3 text-sm ${
        tone === "success" ? "bg-success-soft" : "bg-danger-soft"
      }`}
    >
      <p
        className={`font-bold ${tone === "success" ? "text-success" : "text-danger"}`}
      >
        {label}
      </p>
      {lines.map((line, i) => (
        <p key={i}>{line}</p>
      ))}
    </div>
  );
}

/** "2026-12-09" as "9 Dec". */
function formatDay(day: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));
}
