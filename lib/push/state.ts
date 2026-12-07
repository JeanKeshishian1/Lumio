import { isIos } from "@/lib/pwa/install";

/**
 * What the notifications card can offer on this device (PLAN 3.5):
 * - "unsupported": no Web Push here;
 * - "install-first": iPhone/iPad in Safari, where push needs the app on
 *   the Home Screen (iOS 16.4+);
 * - "blocked": the learner said no in the browser; only settings can undo;
 * - "off" / "on": not subscribed yet, or subscribed on this device.
 */
export type PushState =
  "unsupported" | "install-first" | "blocked" | "off" | "on";

export function pushState(context: {
  hasPush: boolean;
  standalone: boolean;
  userAgent: string;
  maxTouchPoints: number;
  permission: "default" | "granted" | "denied";
  subscribed: boolean;
}): PushState {
  const ios = isIos(context.userAgent, context.maxTouchPoints);
  if (ios && !context.standalone) return "install-first";
  if (!context.hasPush) return "unsupported";
  if (context.permission === "denied") return "blocked";
  return context.subscribed && context.permission === "granted" ? "on" : "off";
}
