import { loadFigure } from "@/lib/content/figures";
import type { Figure as FigureData } from "@/lib/content/schema";

/**
 * A lesson picture: line art from content/figures/, inlined so it takes the
 * theme's colors in light and dark mode. The alt text describes it for screen
 * readers; the caption is shown to everyone.
 */
export async function Figure({ figure }: { figure: FigureData }) {
  const svg = await loadFigure(figure.file);
  if (!svg) return null;
  return (
    <figure className="flex flex-col gap-2">
      <div
        role="img"
        aria-label={figure.alt}
        className="figure-art border-border mx-auto w-full max-w-md rounded-2xl border p-2"
        // Our own committed line art, checked by content:check (no scripts,
        // links or handlers allowed), so it is safe to inline.
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      {figure.caption ? (
        <figcaption className="text-muted text-center text-sm">
          {figure.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
