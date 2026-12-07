import type { SupabaseClient } from "@supabase/supabase-js";

import { sendPush, type VapidKeys } from "@/lib/push/webpush";

import type { Database } from "./database.types";

// No Next.js imports: scheduled jobs send reminders through this too.

/** What the service worker shows. `url` opens on tap. */
export type PushMessage = {
  title: string;
  body: string;
  url: string;
  tag?: string;
};

/**
 * Sends a notification to every device of one learner. Devices the push
 * service says are gone are removed. Returns how many got it.
 */
export async function sendToLearner(
  supabase: SupabaseClient<Database>,
  userId: string,
  message: PushMessage,
  vapid: VapidKeys,
): Promise<number> {
  const { data, error } = await supabase
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth")
    .eq("user_id", userId);
  if (error) throw new Error(`Loading devices failed: ${error.message}`);

  let sent = 0;
  for (const sub of data) {
    const result = await sendPush(sub, message, vapid).catch((err) => {
      console.error("Push failed:", err);
      return { ok: false as const, gone: false, status: 0 };
    });
    if (result.ok) {
      sent += 1;
      await supabase
        .from("push_subscriptions")
        .update({ last_sent_at: new Date().toISOString() })
        .eq("endpoint", sub.endpoint);
    } else if (result.gone) {
      await supabase
        .from("push_subscriptions")
        .delete()
        .eq("endpoint", sub.endpoint);
    } else {
      console.error(`Push to a device failed with status ${result.status}.`);
    }
  }
  return sent;
}
