/**
 * Paints the learner's highlights with the CSS Custom Highlight API, which
 * colours text ranges without touching the page's DOM (React keeps owning
 * it). Browsers without the API simply show no colour; the notes list still
 * shows every highlight's words.
 */
import { highlightRanges } from "@/lib/notes/highlight";

const NAME = "lesson-highlight";
const byPart = new Map<string, Range[]>();

function paint() {
  if (typeof CSS === "undefined" || !("highlights" in CSS)) return;
  const all = [...byPart.values()].flat();
  if (all.length === 0) CSS.highlights.delete(NAME);
  else CSS.highlights.set(NAME, new Highlight(...all));
}

/** Text ranges inside `root` for each quote, ready to paint. */
function rangesFor(root: HTMLElement, quotes: string[]): Range[] {
  const nodes: { node: Text; start: number }[] = [];
  let text = "";
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    nodes.push({ node: n as Text, start: text.length });
    text += n.nodeValue ?? "";
  }
  const locate = (offset: number, isEnd: boolean) => {
    for (let i = nodes.length - 1; i >= 0; i -= 1) {
      const { node, start } = nodes[i];
      if (isEnd ? offset > start : offset >= start) {
        return { node, offset: offset - start };
      }
    }
    return { node: nodes[0].node, offset: 0 };
  };
  return highlightRanges(text, quotes).map(({ start, end }) => {
    const range = document.createRange();
    const a = locate(start, false);
    const b = locate(end, true);
    range.setStart(a.node, a.offset);
    range.setEnd(b.node, b.offset);
    return range;
  });
}

/** Shows one part's highlights; returns a function that takes them away. */
export function showHighlights(
  key: string,
  root: HTMLElement,
  quotes: string[],
): () => void {
  byPart.set(key, quotes.length ? rangesFor(root, quotes) : []);
  paint();
  return () => {
    byPart.delete(key);
    paint();
  };
}
