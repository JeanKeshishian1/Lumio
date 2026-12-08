import { markMatches } from "@/lib/search/search";

/** Text with the query's words highlighted. */
export function Highlighted({
  text,
  words,
}: {
  text: string;
  words: string[];
}) {
  return (
    <>
      {markMatches(text, words).map((piece, i) =>
        piece.match ? (
          <mark
            key={i}
            className="bg-accent-soft text-accent-strong rounded px-0.5 font-semibold"
          >
            {piece.text}
          </mark>
        ) : (
          piece.text
        ),
      )}
    </>
  );
}
