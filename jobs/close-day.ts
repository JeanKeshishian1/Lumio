import { createAdminClient } from "@/lib/supabase/admin";
import { syncStreak } from "@/lib/supabase/streak";

/**
 * The hourly close-day job (docs/PLAN.md 7): for every profile, close the
 * local days that have ended since the last run. Idempotent, so running
 * it every hour (or twice) is safe. One profile failing doesn't stop the
 * others.
 */
export async function closeDayJob(
  env: Record<string, string | undefined>,
  now: Date,
): Promise<{ closed: number; failed: number }> {
  const supabase = createAdminClient(env);
  if (!supabase) {
    console.warn("close-day: SUPABASE_SECRET_KEY isn't set; skipping.");
    return { closed: 0, failed: 0 };
  }
  const { data: profiles, error } = await supabase
    .from("profile")
    .select("user_id, time_zone");
  if (error) throw new Error(`close-day: loading profiles: ${error.message}`);

  let failed = 0;
  for (const profile of profiles) {
    try {
      await syncStreak(supabase, profile.user_id, profile.time_zone, now);
    } catch (err) {
      failed += 1;
      console.error(`close-day: profile ${profile.user_id}:`, err);
    }
  }
  return { closed: profiles.length - failed, failed };
}
