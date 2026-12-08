/**
 * How the learner can add Papatya to their home screen on this device:
 * - "installed": already running as the installed app;
 * - "prompt": the browser offered its own install dialog (Chrome, Edge,
 *   Android), so one tap installs it;
 * - "ios": iPhone or iPad, where it's Share → Add to Home Screen;
 * - "unavailable": no way we know of (e.g. desktop Firefox), so say nothing.
 */
export type InstallOption = "installed" | "prompt" | "ios" | "unavailable";

export type InstallContext = {
  /** display-mode: standalone matches, or navigator.standalone on iOS. */
  standalone: boolean;
  /** A beforeinstallprompt event was caught and not used yet. */
  canPrompt: boolean;
  userAgent: string;
  /** navigator.maxTouchPoints: iPadOS reports itself as a Mac. */
  maxTouchPoints: number;
};

export function installOption(context: InstallContext): InstallOption {
  if (context.standalone) return "installed";
  if (context.canPrompt) return "prompt";
  if (isIos(context.userAgent, context.maxTouchPoints)) return "ios";
  return "unavailable";
}

export function isIos(userAgent: string, maxTouchPoints: number): boolean {
  if (/iPhone|iPad|iPod/.test(userAgent)) return true;
  return /Macintosh/.test(userAgent) && maxTouchPoints > 1;
}
