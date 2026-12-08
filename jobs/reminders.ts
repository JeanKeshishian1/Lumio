import {
  addDays,
  localDate,
  localHour,
  localMinutes,
  localTimeToInstant,
} from "@/lib/domain/dates";
import { RECAP_HOUR } from "@/lib/domain/recap";
import { weekdayIndex } from "@/lib/domain/schedule";
import {
  RECENTLY_ACTIVE_MINUTES,
  SEND_GRACE_MINUTES,
  clockMinutes,
  pickReminderTimes,
  streakSaverDue,
} from "@/lib/domain/reminders";
import { savageLines } from "@/content/savage-lines";
import { getVapidKeys } from "@/lib/push/config";
import { seededRandom } from "@/lib/quiz/draw";
import { pickReminderTask, reminderMessage } from "@/lib/reminders/task";
import { savagePush } from "@/lib/savage/push";
import { lastActivityAt } from "@/lib/supabase/activity";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendToLearner } from "@/lib/supabase/push";
import { countedDays } from "@/lib/supabase/streak";

/** The Sunday recap notification (PLAN 3.12). */
const RECAP_MESSAGE = {
  title: "Your week with Papatya 🌼",
  body: "Your weekly recap is ready: study time, topics and how you're pacing.",
};

type Admin = NonNullable<ReturnType<typeof createAdminClient>>;
type Profile = {
  user_id: string;
  time_zone: string;
  reminder_window_start: string;
  reminder_window_end: string;
  reminders_per_day: number;
  savage_mode: boolean;
};

/** A seed from text, so two runs on the same day plan the same times. */
function seedOf(text: string): number {
  let hash = 2166136261;
  for (const char of text) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  }
  return hash >>> 0;
}

/**
 * The reminders job, every 5 minutes (docs/PLAN.md 3.5 and 7): for every
 * learner with a device that allows notifications, plan today's random
 * times, send the ones that are due with a small task, and nudge once at
 * 21:00 if nothing counted today. Safe to run twice.
 */
export async function remindersJob(
  env: Record<string, string | undefined>,
  now: Date,
): Promise<{ sent: number; skipped: number }> {
  const supabase = createAdminClient(env);
  const vapid = getVapidKeys(env);
  if (!supabase || !vapid) {
    console.warn("reminders: Supabase secret key or VAPID keys missing.");
    return { sent: 0, skipped: 0 };
  }
  const { data: devices, error: devicesError } = await supabase
    .from("push_subscriptions")
    .select("user_id");
  if (devicesError) throw new Error(devicesError.message);
  const users = [...new Set(devices.map((d) => d.user_id))];
  if (users.length === 0) return { sent: 0, skipped: 0 };

  const profiles = await loadProfiles(supabase, users);

  const total = { sent: 0, skipped: 0 };
  for (const profile of profiles) {
    try {
      const result = await forLearner(supabase, profile, vapid, now);
      total.sent += result.sent;
      total.skipped += result.skipped;
    } catch (err) {
      console.error(`reminders: profile ${profile.user_id}:`, err);
    }
  }
  return total;
}

async function forLearner(
  supabase: Admin,
  profile: Profile,
  vapid: NonNullable<ReturnType<typeof getVapidKeys>>,
  now: Date,
) {
  const zone = profile.time_zone;
  const today = localDate(now, zone);
  const random = seededRandom(seedOf(`${profile.user_id}:${today}`));

  // Plan today's daily reminders once (the same seed gives the same times,
  // so a second run inserts nothing new).
  const { count } = await supabase
    .from("reminders")
    .select("id", { count: "exact", head: true })
    .eq("user_id", profile.user_id)
    .eq("local_date", today)
    .eq("kind", "daily");
  if (!count) {
    const times = pickReminderTimes(
      clockMinutes(profile.reminder_window_start),
      clockMinutes(profile.reminder_window_end),
      profile.reminders_per_day,
      random,
    );
    if (times.length) {
      await supabase.from("reminders").upsert(
        times.map((minutes) => ({
          user_id: profile.user_id,
          local_date: today,
          kind: "daily",
          send_at: localTimeToInstant(today, minutes, zone).toISOString(),
        })),
        {
          onConflict: "user_id,local_date,kind,send_at",
          ignoreDuplicates: true,
        },
      );
    }
  }

  // The streak saver: at 21:00 local, once, if nothing counted today.
  const counted = await countedDays(supabase, profile.user_id, zone, today);
  const { count: savers } = await supabase
    .from("reminders")
    .select("id", { count: "exact", head: true })
    .eq("user_id", profile.user_id)
    .eq("local_date", today)
    .eq("kind", "saver");
  const minutesNow = localMinutes(now, zone);
  if (streakSaverDue(minutesNow, counted.has(today), Boolean(savers))) {
    await supabase.from("reminders").upsert(
      {
        user_id: profile.user_id,
        local_date: today,
        kind: "saver",
        send_at: now.toISOString(),
      },
      { onConflict: "user_id,local_date,kind,send_at", ignoreDuplicates: true },
    );
  }

  // The weekly recap: Sunday from 19:00 local, once.
  if (weekdayIndex(today) === 6 && localHour(now, zone) >= RECAP_HOUR) {
    await supabase.from("reminders").upsert(
      {
        user_id: profile.user_id,
        local_date: today,
        kind: "recap",
        send_at: localTimeToInstant(today, RECAP_HOUR * 60, zone).toISOString(),
      },
      { onConflict: "user_id,local_date,kind,send_at", ignoreDuplicates: true },
    );
  }

  // Send what's due.
  const { data: due } = await supabase
    .from("reminders")
    .select("id, kind, send_at")
    .eq("user_id", profile.user_id)
    .gte("local_date", addDays(today, -1))
    .is("sent_at", null)
    .is("skipped_at", null)
    .lte("send_at", now.toISOString())
    .order("send_at", { ascending: true });

  const result = { sent: 0, skipped: 0 };
  const last = await lastActivityAt(supabase, profile.user_id);
  const recentlyActive =
    last !== undefined &&
    now.getTime() - last.getTime() < RECENTLY_ACTIVE_MINUTES * 60_000;

  for (const reminder of due ?? []) {
    const late =
      now.getTime() - Date.parse(reminder.send_at) >
      SEND_GRACE_MINUTES * 60_000;
    if (reminder.kind === "recap") {
      // A recap sent hours late is still worth it the same evening.
      const claim = await supabase
        .from("reminders")
        .update({ sent_at: now.toISOString(), url: "/progress/recap" })
        .eq("id", reminder.id)
        .is("sent_at", null)
        .is("skipped_at", null)
        .select("id");
      if (!claim.data?.length) continue;
      const recap =
        (profile.savage_mode && savagePush(savageLines, "recap", random)) ||
        RECAP_MESSAGE;
      await sendToLearner(
        supabase,
        profile.user_id,
        { ...recap, url: "/progress/recap", tag: "lumio-recap" },
        vapid,
      );
      result.sent += 1;
      continue;
    }
    const kind = reminder.kind === "saver" ? "saver" : "daily";
    // Mark it first, so a run at the same time can't send it twice.
    const claim = await supabase
      .from("reminders")
      .update(
        late || (recentlyActive && kind === "daily")
          ? { skipped_at: now.toISOString() }
          : { sent_at: now.toISOString() },
      )
      .eq("id", reminder.id)
      .is("sent_at", null)
      .is("skipped_at", null)
      .select("id");
    if (!claim.data?.length) continue;
    if (late || (recentlyActive && kind === "daily")) {
      result.skipped += 1;
      continue;
    }

    const task = await pickReminderTask(
      supabase,
      profile.user_id,
      today,
      random,
    );
    const url = task.kind === "none" ? "/" : `/quick/${reminder.id}`;
    await supabase
      .from("reminders")
      .update({
        item_id: task.kind === "none" ? null : task.itemId,
        url,
      })
      .eq("id", reminder.id);
    // Savage mode (PLAN 3.12): guilt trips instead of the friendly words.
    const message =
      (profile.savage_mode &&
        savagePush(
          savageLines,
          kind,
          random,
          kind === "saver"
            ? await streakAtRisk(supabase, profile.user_id)
            : undefined,
        )) ||
      reminderMessage(task, kind);
    await sendToLearner(
      supabase,
      profile.user_id,
      { ...message, url, tag: `lumio-${kind}` },
      vapid,
    );
    result.sent += 1;
  }
  return result;
}

/** Days in the streak up to yesterday: what tonight's saver could lose. */
async function streakAtRisk(
  supabase: Admin,
  userId: string,
): Promise<number | undefined> {
  const { data } = await supabase
    .from("streak_state")
    .select("current")
    .eq("user_id", userId)
    .maybeSingle();
  return data?.current;
}

/**
 * The learners' reminder settings. Until the savage mode migration is run
 * on a database, savage_mode is missing; then it counts as on (its default)
 * and reminders keep going.
 */
async function loadProfiles(
  supabase: Admin,
  users: string[],
): Promise<Profile[]> {
  const full = await supabase
    .from("profile")
    .select(
      "user_id, time_zone, reminder_window_start, reminder_window_end, reminders_per_day, savage_mode",
    )
    .in("user_id", users);
  if (!full.error) return full.data;
  const basic = await supabase
    .from("profile")
    .select(
      "user_id, time_zone, reminder_window_start, reminder_window_end, reminders_per_day",
    )
    .in("user_id", users);
  if (basic.error) {
    throw new Error(`reminders: loading profiles: ${basic.error.message}`);
  }
  return basic.data.map((row) => ({ ...row, savage_mode: true }));
}
