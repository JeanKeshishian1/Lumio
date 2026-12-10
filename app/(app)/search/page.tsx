import type { Metadata } from "next";
import Link from "next/link";

import { CheatCode } from "@/components/fun/CheatCode";
import { Mascot } from "@/components/fun/Mascot";
import { Highlighted } from "@/components/search/Highlighted";
import { SearchForm } from "@/components/search/SearchForm";
import { BackLink } from "@/components/ui/BackLink";
import { PageHeader } from "@/components/shell/PageHeader";
import { isCheatCode } from "@/lib/domain/eggs";
import { getSearchDocs } from "@/lib/search/docs";
import { queryWords, searchTopics } from "@/lib/search/search";

export const metadata: Metadata = { title: "Search · Papatya" };

export default async function SearchPage({
  searchParams,
}: PageProps<"/search">) {
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : (raw ?? "")).slice(0, 100);
  // The cheat code (PLAN 3.13) is a search that finds daisies, not topics.
  const cheat = isCheatCode(query);
  const words = cheat ? [] : queryWords(query);
  const hits = words.length ? searchTopics(await getSearchDocs(), query) : [];

  return (
    <>
      <BackLink href="/learn">Learn</BackLink>
      <PageHeader title="Search">
        Lessons, key points and flashcards from all 129 topics.
      </PageHeader>
      <SearchForm query={query} autoFocus={!query} />

      {cheat ? (
        <CheatCode />
      ) : !words.length ? (
        query ? (
          <p className="text-muted">Type at least two letters.</p>
        ) : null
      ) : hits.length === 0 ? (
        <section className="rounded-card bg-surface shadow-card flex items-center gap-4 p-6">
          <Mascot mood="sleepy" size={64} />
          <p>
            Nothing found for <strong>{query}</strong>. Try a shorter word or a
            different spelling.
          </p>
        </section>
      ) : (
        <section
          aria-labelledby="results-title"
          className="flex flex-col gap-3"
        >
          <h2 id="results-title" className="text-muted text-sm font-semibold">
            {hits.length === 1 ? "1 topic" : `${hits.length} topics`}
          </h2>
          <ul className="flex flex-col gap-3">
            {hits.map((hit) => (
              <li key={hit.topicId}>
                <Link
                  href={`/learn/${hit.subjectId}/${hit.topicId}${hit.part ? `#part-${hit.part}` : ""}`}
                  className="rounded-card bg-surface shadow-card hover:bg-surface-sunken flex flex-col gap-1 p-5"
                >
                  <span className="text-accent-strong text-xs font-semibold">
                    {hit.place}
                  </span>
                  <span className="font-bold">
                    <Highlighted text={hit.title} words={words} />
                  </span>
                  {hit.snippet ? (
                    <span className="text-muted text-sm">
                      <Highlighted text={hit.snippet} words={words} />
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
