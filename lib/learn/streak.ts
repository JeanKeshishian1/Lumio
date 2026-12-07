import { connection } from "next/server";

import { timeZoneOf } from "@/lib/supabase/review";
import { createClient } from "@/lib/supabase/server";
import { syncStreak, type StreakView } from "@/lib/supabase/streak";

/**
 * The signed-in learner's streak. Closes any finished days first, so the
 * streak is right even if the hourly job missed a run (PLAN 3.6).
 */
export async function getStreak(): Promise<StreakView | undefined> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return undefined;
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return undefined;
  try {
    return await syncStreak(
      supabase,
      userId,
      await timeZoneOf(supabase),
      new Date(),
    );
  } catch (error) {
    console.error("Updating the streak failed:", error);
    return undefined;
  }
}
