"use client";

import { useEffect, useState, useTransition } from "react";

import {
  removePushSubscription,
  savePushSubscription,
  sendTestPush,
} from "@/app/(app)/me/push-actions";
import { fromBase64Url } from "@/lib/push/base64url";
import { pushState, type PushState } from "@/lib/push/state";

/** A short name for this device, so settings can tell devices apart. */
function deviceLabel(): string {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1))
    return "iPad";
  if (/Android/.test(ua)) return "Android";
  return "Computer";
}

async function currentState(): Promise<{
  state: PushState;
  subscription: PushSubscription | null;
}> {
  const hasPush =
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window;
  const registration = hasPush
    ? await navigator.serviceWorker.getRegistration()
    : undefined;
  const subscription =
    (await registration?.pushManager.getSubscription()) ?? null;
  return {
    subscription,
    state: pushState({
      hasPush: hasPush && registration !== undefined,
      standalone:
        matchMedia("(display-mode: standalone)").matches ||
        (navigator as { standalone?: boolean }).standalone === true,
      userAgent: navigator.userAgent,
      maxTouchPoints: navigator.maxTouchPoints,
      permission: hasPush ? Notification.permission : "default",
      subscribed: subscription !== null,
    }),
  };
}

/**
 * Turns reminders on for this device (PLAN 3.5): asks for permission,
 * subscribes with Papatya's VAPID key and saves the device. On iPhone it
 * first explains that the app must be on the Home Screen.
 */
export function NotificationsCard({
  vapidPublicKey,
}: {
  vapidPublicKey: string;
}) {
  const [state, setState] = useState<PushState | "loading">("loading");
  const [note, setNote] = useState("");
  const [busy, startBusy] = useTransition();

  useEffect(() => {
    let live = true;
    void currentState().then(({ state }) => {
      if (live) setState(state);
    });
    return () => {
      live = false;
    };
  }, []);

  const turnOn = () =>
    startBusy(async () => {
      setNote("");
      try {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          setState(permission === "denied" ? "blocked" : "off");
          return;
        }
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: fromBase64Url(vapidPublicKey),
        });
        const json = subscription.toJSON();
        await savePushSubscription({
          endpoint: json.endpoint,
          keys: json.keys,
          label: deviceLabel(),
        });
        setState("on");
      } catch {
        setNote("Couldn't turn notifications on. Please try again.");
      }
    });

  const turnOff = () =>
    startBusy(async () => {
      setNote("");
      const { subscription } = await currentState();
      if (subscription) {
        await removePushSubscription(subscription.endpoint).catch(() => {});
        await subscription.unsubscribe();
      }
      setState("off");
    });

  const test = () =>
    startBusy(async () => {
      try {
        const sent = await sendTestPush();
        setNote(
          sent
            ? "Sent! It should pop up in a moment."
            : "No device got it. Try turning notifications off and on.",
        );
      } catch {
        setNote("Couldn't send a test right now.");
      }
    });

  if (state === "loading" || state === "unsupported") return null;

  return (
    <section
      aria-labelledby="notifications-title"
      className="rounded-card bg-surface shadow-card flex flex-col gap-3 p-6"
    >
      <h2 id="notifications-title" className="text-lg font-bold">
        On this device
      </h2>
      {state === "install-first" ? (
        <p className="text-muted">
          On iPhone and iPad, reminders work once Papatya is on your Home
          Screen. Add it first (Share, then Add to Home Screen), open it from
          there, and turn reminders on here.
        </p>
      ) : state === "blocked" ? (
        <p className="text-muted">
          Notifications are blocked for Papatya. Allow them in your browser or
          phone settings, then come back here.
        </p>
      ) : state === "off" ? (
        <>
          <p className="text-muted">
            A few gentle nudges a day, at random times, each with one small
            thing to do.
          </p>
          <button
            type="button"
            onClick={turnOn}
            disabled={busy}
            className="bg-accent text-accent-contrast min-h-11 rounded-full px-6 font-bold transition-transform active:scale-95 disabled:opacity-50"
          >
            Turn on reminders
          </button>
        </>
      ) : (
        <>
          <p className="text-muted">Reminders are on for this device.</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={test}
              disabled={busy}
              className="bg-accent text-accent-contrast min-h-11 rounded-full px-4 font-bold disabled:opacity-50"
            >
              Send a test
            </button>
            <button
              type="button"
              onClick={turnOff}
              disabled={busy}
              className="border-border text-accent-strong min-h-11 rounded-full border px-4 font-semibold disabled:opacity-50"
            >
              Turn off
            </button>
          </div>
        </>
      )}
      <p role="status" className="text-muted text-sm">
        {note}
      </p>
    </section>
  );
}
