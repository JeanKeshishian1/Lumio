"use server";

import { z } from "zod";

import { getVapidKeys } from "@/lib/push/config";
import { signedIn } from "@/lib/supabase/progress";
import { sendToLearner } from "@/lib/supabase/push";

const SubscriptionSchema = z.object({
  endpoint: z.url({ protocol: /^https$/ }).max(1000),
  keys: z.object({
    p256dh: z.string().regex(/^[A-Za-z0-9_-]{80,100}$/),
    auth: z.string().regex(/^[A-Za-z0-9_-]{16,30}$/),
  }),
  label: z.string().trim().max(60).optional(),
});

/** Saves this device's push subscription for the signed-in learner. */
export async function savePushSubscription(raw: unknown): Promise<void> {
  const sub = SubscriptionSchema.parse(raw);
  const { supabase, userId } = await signedIn();
  const { error } = await supabase.from("push_subscriptions").upsert(
    {
      user_id: userId,
      endpoint: sub.endpoint,
      p256dh: sub.keys.p256dh,
      auth: sub.keys.auth,
      device_label: sub.label ?? null,
    },
    { onConflict: "endpoint" },
  );
  if (error) throw new Error(`Saving the device failed: ${error.message}`);
}

/** Forgets this device (notifications turned off here). */
export async function removePushSubscription(endpoint: unknown): Promise<void> {
  const parsed = z.string().max(1000).parse(endpoint);
  const { supabase } = await signedIn();
  const { error } = await supabase
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", parsed);
  if (error) throw new Error(`Removing the device failed: ${error.message}`);
}

/** Sends a test notification to every device of the learner. */
export async function sendTestPush(): Promise<number> {
  const vapid = getVapidKeys();
  if (!vapid) throw new Error("Notifications aren't set up yet.");
  const { supabase, userId } = await signedIn();
  return sendToLearner(
    supabase,
    userId,
    {
      title: "Hello from Papatya ✨",
      body: "Notifications work. Reminders will look just like this.",
      url: "/",
      tag: "lumio-test",
    },
    vapid,
  );
}
