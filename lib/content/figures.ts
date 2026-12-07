import { prepareFigureSvg } from "./svg";

/**
 * The lesson figures under content/figures/, as SVG source. The Workers
 * runtime has no file system, so the bundler collects them through a glob
 * (`?raw` is mapped to plain text in next.config.ts). Server-only: figures are
 * inlined into the page, so the browser never fetches them separately and
 * they show offline whenever the page does.
 */
const figureFiles = import.meta.glob<string>("../../content/figures/*.svg", {
  query: "?raw",
  import: "default",
});

/** A figure ready to inline, or undefined if there is no such file. */
export async function loadFigure(file: string): Promise<string | undefined> {
  const load = figureFiles[`../../content/figures/${file}`];
  return load ? prepareFigureSvg(await load()) : undefined;
}
