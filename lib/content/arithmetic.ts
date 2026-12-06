/**
 * A tiny, safe evaluator for the `check` expressions on numeric answers
 * (e.g. "0.5 * 22.4", "(2 * 1.008 + 16) * 3", "6.022e23 / 2"). It never runs
 * code: it parses numbers, + - * / ^, parentheses and a few math functions.
 */

const FUNCTIONS: Record<string, (x: number) => number> = {
  sqrt: Math.sqrt,
  log10: Math.log10,
  ln: Math.log,
  exp: Math.exp,
  abs: Math.abs,
};

const TOKEN =
  /\s*(\d+(?:\.\d+)?(?:e[+-]?\d+)?|\.\d+(?:e[+-]?\d+)?|[a-z][a-z0-9]*|[-+*/^()])/iy;

function tokenize(expression: string): string[] {
  const tokens: string[] = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < expression.length) {
    if (/^\s*$/.test(expression.slice(TOKEN.lastIndex))) break;
    const start = TOKEN.lastIndex;
    const match = TOKEN.exec(expression);
    if (!match) {
      throw new SyntaxError(
        `Unexpected "${expression.slice(start).trim()[0]}" in "${expression}"`,
      );
    }
    tokens.push(match[1]);
  }
  return tokens;
}

/** Evaluates an arithmetic expression. Throws a SyntaxError on anything else. */
export function evaluate(expression: string): number {
  const tokens = tokenize(expression);
  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];
  const fail = (what: string): never => {
    throw new SyntaxError(`${what} in "${expression}"`);
  };

  // expression := term (("+" | "-") term)*
  function parseExpression(): number {
    let value = parseTerm();
    while (peek() === "+" || peek() === "-") {
      value = next() === "+" ? value + parseTerm() : value - parseTerm();
    }
    return value;
  }

  // term := unary (("*" | "/") unary)*
  function parseTerm(): number {
    let value = parseUnary();
    while (peek() === "*" || peek() === "/") {
      value = next() === "*" ? value * parseUnary() : value / parseUnary();
    }
    return value;
  }

  // unary := ("-" | "+") unary | power
  function parseUnary(): number {
    if (peek() === "-" || peek() === "+") {
      const sign = next() === "-" ? -1 : 1;
      return sign * parseUnary();
    }
    return parsePower();
  }

  // power := primary ("^" unary)?   (right-associative, binds tighter than unary minus)
  function parsePower(): number {
    const base = parsePrimary();
    if (peek() === "^") {
      next();
      return base ** parseUnary();
    }
    return base;
  }

  // primary := number | "(" expression ")" | function "(" expression ")"
  function parsePrimary(): number {
    const token = next();
    if (token === undefined) return fail("Unexpected end");
    if (token === "(") {
      const value = parseExpression();
      if (next() !== ")") fail('Missing ")"');
      return value;
    }
    if (/^[a-z]/i.test(token)) {
      const fn = FUNCTIONS[token.toLowerCase()];
      if (!fn) fail(`Unknown function "${token}"`);
      if (next() !== "(") fail(`"${token}" needs "("`);
      const value = parseExpression();
      if (next() !== ")") fail('Missing ")"');
      return fn(value);
    }
    const value = Number(token);
    if (Number.isNaN(value)) fail(`Unexpected "${token}"`);
    return value;
  }

  const value = parseExpression();
  if (pos < tokens.length) fail(`Unexpected "${tokens[pos]}"`);
  return value;
}

/** Whether `value` is within `tolerance` of `answer` (allowing float noise). */
export function withinTolerance(
  value: number,
  answer: number,
  tolerance: number,
): boolean {
  const noise = 1e-9 * Math.max(1, Math.abs(answer));
  return Math.abs(value - answer) <= tolerance + noise;
}
