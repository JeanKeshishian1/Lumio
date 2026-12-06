import { toHex, type Oklch } from "./color";

/**
 * The page background (--bg in app/globals.css) as hex, for the places CSS
 * variables can't reach: the web app manifest and the browser's theme-color.
 * app-colors.test.ts checks these stay equal to the tokens.
 */
export const BG_LIGHT: Oklch = { l: 0.975, c: 0.012, h: 85 };
export const BG_DARK: Oklch = { l: 0.2, c: 0.03, h: 290 };

export const APP_COLORS = {
  light: toHex(BG_LIGHT),
  dark: toHex(BG_DARK),
} as const;
