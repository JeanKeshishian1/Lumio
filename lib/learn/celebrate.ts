/**
 * Level-ups and new badges to celebrate (PLAN 3.7), against what this
 * device has already seen. The first time, everything counts as seen, so
 * opening the app on a new phone doesn't throw a party for old news.
 */
export const SEEN_KEY = "lumio.achievements";

export type Seen = { level: number; badges: string[] };

export function parseSeen(raw: string | null): Seen | undefined {
  try {
    const value = JSON.parse(raw ?? "");
    if (
      typeof value?.level === "number" &&
      Array.isArray(value.badges) &&
      value.badges.every((b: unknown) => typeof b === "string")
    ) {
      return value;
    }
  } catch {
    // Unreadable: treat as never seen.
  }
  return undefined;
}

/** What's new since `seen`: a level-up and badge IDs earned since. */
export function whatsNew(
  seen: Seen | undefined,
  now: Seen,
): { levelUp: number | undefined; badges: string[] } {
  if (!seen) return { levelUp: undefined, badges: [] };
  return {
    levelUp: now.level > seen.level ? now.level : undefined,
    badges: now.badges.filter((id) => !seen.badges.includes(id)),
  };
}
