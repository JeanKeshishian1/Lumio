import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { APP_COLORS, BG_DARK, BG_LIGHT } from "./app-colors";
import { toCss } from "./color";

const css = readFileSync(
  fileURLToPath(new URL("../../app/globals.css", import.meta.url)),
  "utf8",
).replace(/\s+/g, " ");

describe("APP_COLORS", () => {
  it("matches the --bg token in both modes", () => {
    expect(css).toContain(
      `--bg: light-dark(${toCss(BG_LIGHT)}, ${toCss(BG_DARK)});`,
    );
  });

  it("is hex, as the manifest needs", () => {
    expect(APP_COLORS).toEqual({ light: "#faf6ee", dark: "#161423" });
  });
});
