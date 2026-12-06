import { installOption, type InstallOption } from "./install";

/**
 * Keeps the browser's install offer (the beforeinstallprompt event) so the
 * Me screen can show an Install button later. Chrome fires that event once,
 * early, so this module starts listening as soon as it loads on any page
 * (RegisterServiceWorker imports it).
 */

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let deferred: InstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // Show our own button instead of the mini-bar.
    deferred = event as InstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    installed = true;
    notify();
  });
}

function isStandalone(): boolean {
  return (
    installed ||
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export const installStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot(): InstallOption {
    return installOption({
      standalone: isStandalone(),
      canPrompt: deferred !== null,
      userAgent: navigator.userAgent,
      maxTouchPoints: navigator.maxTouchPoints,
    });
  },
  getServerSnapshot(): InstallOption {
    return "unavailable";
  },
  /** Opens the browser's install dialog. It can only be used once. */
  async prompt(): Promise<void> {
    const event = deferred;
    if (!event) return;
    deferred = null;
    await event.prompt();
    await event.userChoice;
    notify();
  },
};
