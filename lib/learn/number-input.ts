/**
 * Reads a number the learner typed. Forgiving about how people write
 * numbers on a phone: a comma or a dot as the decimal mark ("2,5"),
 * spaces and thin spaces between digit groups ("6 022"), a minus sign
 * (− or -), and powers of ten as "1.5e3", "6.02×10^23", "6.02*10^23" or
 * "6.02 x 10^23". Returns undefined for anything it can't read for sure,
 * such as "1,234.5" (is the comma a decimal mark or a separator?).
 */
export function parseNumberInput(raw: string): number | undefined {
  let text = raw
    .trim()
    .replace(/[\s   ]+/g, "")
    .replace(/−/g, "-");
  if (!text) return undefined;

  let exponent = 0;
  const power = /^(.+?)(?:[×xX*·]10\^([+-]?\d+)|[eE]([+-]?\d+))$/.exec(text);
  if (power) {
    text = power[1];
    exponent = Number(power[2] ?? power[3]);
  }

  if (text.includes(",") && text.includes(".")) return undefined;
  text = text.replace(",", ".");
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(text)) return undefined;

  const value = Number(text) * 10 ** exponent;
  return Number.isFinite(value) ? value : undefined;
}

/**
 * Flips the sign of what the learner typed. Phone decimal keypads (iOS)
 * have no minus key, so the number field has a ± button that calls this.
 */
export function toggleSign(raw: string): string {
  const text = raw.trimStart();
  return /^[-−]/.test(text) ? text.slice(1) : `−${text}`;
}
