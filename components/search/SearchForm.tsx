/**
 * The search box: a plain GET form to /search, so it works without
 * JavaScript and the results page can be bookmarked or shared to itself.
 */
export function SearchForm({
  query = "",
  autoFocus = false,
}: {
  query?: string;
  autoFocus?: boolean;
}) {
  return (
    <form action="/search" role="search" className="flex gap-2">
      <label className="bg-surface shadow-card focus-within:ring-accent flex min-h-12 flex-1 items-center gap-2 rounded-full px-4 focus-within:ring-2">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="text-muted shrink-0"
        >
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5" />
        </svg>
        <span className="sr-only">Search all topics</span>
        <input
          type="search"
          name="q"
          defaultValue={query}
          autoFocus={autoFocus}
          placeholder="Search all topics"
          enterKeyHint="search"
          autoComplete="off"
          className="placeholder:text-muted min-w-0 flex-1 bg-transparent py-2 outline-none"
        />
      </label>
      <button
        type="submit"
        className="bg-accent text-accent-contrast min-h-12 rounded-full px-5 font-bold transition-transform active:scale-95"
      >
        Search
      </button>
    </form>
  );
}
