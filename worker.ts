/**
 * The Cloudflare Worker entry: OpenNext's generated fetch handler for the
 * app, plus the Cron Trigger jobs (docs/PLAN.md 7). Schedules are set in
 * wrangler.jsonc under triggers.crons.
 * See https://opennext.js.org/cloudflare/howtos/custom-worker
 */
// eslint-disable-next-line @typescript-eslint/ban-ts-comment -- the file only exists after a build
// @ts-ignore `.open-next/worker.js` is generated at build time.
import { default as handler } from "./.open-next/worker.js";

import { closeDayJob } from "./jobs/close-day";
import { remindersJob } from "./jobs/reminders";

type Env = Record<string, string | undefined>;
type ScheduledController = { cron: string; scheduledTime: number };
type Context = { waitUntil(promise: Promise<unknown>): void };

const worker = {
  fetch: handler.fetch,

  async scheduled(controller: ScheduledController, env: Env, ctx: Context) {
    const now = new Date(controller.scheduledTime);
    // Every 5 minutes. Both jobs are idempotent: close the learner's
    // finished days (streak and freezes), then plan and send reminders.
    ctx.waitUntil(
      (async () => {
        const closed = await closeDayJob(env, now);
        console.log("close-day:", JSON.stringify(closed));
        const reminders = await remindersJob(env, now);
        console.log("reminders:", JSON.stringify(reminders));
      })().catch((err) => console.error("scheduled:", err)),
    );
  },
};

export default worker;
