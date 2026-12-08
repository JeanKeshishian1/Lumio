import { pickLine, type SavageLines } from "./lines";

/** Which notification is being sent. */
export type PushKind = "daily" | "saver" | "recap";

const TITLES: Record<PushKind, string> = {
  daily: "Papatya 🌶️",
  saver: "Papatya is wilting 🥀",
  recap: "Your week, judged 🌶️",
};

/**
 * A savage notification (PLAN 3.12), or undefined when the group has no
 * line that fits (then the friendly one goes out). `days` is the streak at
 * risk, for {days}.
 */
export function savagePush(
  lines: SavageLines,
  kind: PushKind,
  random: () => number,
  days?: number,
): { title: string; body: string } | undefined {
  const group =
    kind === "daily"
      ? lines.reminders
      : kind === "saver"
        ? lines.streakSaver
        : lines.recapReady;
  const body = pickLine(lines, group, random, { days });
  return body ? { title: TITLES[kind], body } : undefined;
}
