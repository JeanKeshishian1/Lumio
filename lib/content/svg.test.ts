import { describe, expect, it } from "vitest";

import { lintFigureSvg, prepareFigureSvg } from "./svg";

const ok = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">${body}</svg>`;

describe("lintFigureSvg", () => {
  it("accepts plain line art that uses the figure classes", () => {
    expect(
      lintFigureSvg(
        ok(
          '<path class="rose thin" d="M0 0L10 10"/><text x="4" y="4" class="small muted" text-anchor="middle">Aorta</text><path fill="none" d="M1 1"/>',
        ),
      ),
    ).toEqual([]);
  });

  it("needs a viewBox and no fixed size", () => {
    expect(lintFigureSvg('<svg width="10" height="10"></svg>')).toEqual([
      "needs a viewBox",
      "root <svg> must not set width or height (it scales)",
    ]);
  });

  it("rejects scripts, links, handlers, styles and ids", () => {
    expect(
      lintFigureSvg(
        ok(
          '<script>x()</script><a href="https://x.y"><rect id="r" style="fill:red" onclick="x()"/></a>',
        ),
      ),
    ).toEqual([
      "must not use <script>",
      "must not use <a>",
      "must not have event handlers",
      "must not link anywhere",
      "must not use style attributes",
      "must not use id attributes (they clash once inlined)",
    ]);
  });

  it("rejects colors of its own and unknown classes", () => {
    expect(
      lintFigureSvg(
        ok(
          '<rect stroke="#f00" class="rose sparkly"/><circle class="sparkly"/>',
        ),
      ),
    ).toEqual([
      'must not set its own colors; use classes (fill="none" is fine)',
      "must not contain color values",
      'uses unknown class "sparkly"',
    ]);
  });
});

describe("prepareFigureSvg", () => {
  it("drops the prolog and comments and hides the drawing from screen readers", () => {
    expect(
      prepareFigureSvg(
        '<?xml version="1.0"?>\n<!-- drawn by hand -->\n<svg viewBox="0 0 1 1"></svg>\n',
      ),
    ).toBe(
      '<svg aria-hidden="true" focusable="false" viewBox="0 0 1 1"></svg>',
    );
  });
});
