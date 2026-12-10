import type { SupabaseClient } from "@supabase/supabase-js";

import { addDays, localDate, type LocalDate } from "@/lib/domain/dates";
import {
  closeDays,
  freezesLeft,
  shownStreak,
  startStreak,
  streakFuneral,
  type DayStatus,
  type StreakFuneral,
  type StreakState,
} from "@/lib/domain/streak";

import type { Database } from "./database.types";

// No Next.js imports here: the close-day job runs this outside Next.

type Client = SupabaseClient<Database>;

/**
 * Local days since `from` with something that counts (PLAN 3.6): an
 * explanation section ticked or a deck finished, any finished quiz
 * (topic, ladder, exam, review session, reminder question) or an exercise
 * set done. Review sessions always ask every due item (up to 20), so any
 * finished one meets "5+ items or all due".
 */
export async function countedDays(
  supabase: Client,
  userId: string,
  timeZone: string,
  from: LocalDate,
): Promise<Set<LocalDate>> {
  // A day early in UTC covers every zone; local dates are filtered below.
  const since = `${addDays(from, -1)}T00:00:00Z`;
  const [steps, quizzes, exercises] = await Promise.all([
    supabase
      .from("step_progress")
      .select("done_at")
      .eq("user_id", userId)
      .gte("done_at", since),
    supabase
      .from("quiz_attempts")
      .select("finished_at")
      .eq("user_id", userId)
      .gte("finished_at", since),
    supabase
      .from("topic_progress")
      .select("exercises_done_at")
      .eq("user_id", userId)
      .gte("exercises_done_at", since),
  ]);
  const error = steps.error ?? quizzes.error ?? exercises.error;
  if (error) throw new Error(`Loading activity failed: ${error.message}`);
  const instants = [
    ...(steps.data ?? []).map((r) => r.done_at),
    ...(quizzes.data ?? []).map((r) => r.finished_at),
    ...(exercises.data ?? []).flatMap((r) => r.exercises_done_at ?? []),
  ];
  return new Set(
    instants
      .map((at) => localDate(new Date(at), timeZone))
      .filter((day) => day >= from),
  );
}

export type StreakView = {
  shown: number;
  longest: number;
  freezesLeft: number;
  todayCounted: boolean;
  /** How yesterday was closed, for the "Papatya used a freeze" card. */
  yesterday: DayStatus | undefined;
  /** A recently lost streak and the comeback so far (PLAN 3.13). */
  funeral: StreakFuneral | undefined;
};

/**
 * Closes the learner's finished days (idempotent) and returns the streak.
 * Used by the hourly close-day job (secret key) and when the app opens
 * (as the learner, under RLS), so a missed cron run can't lose a streak.
 */
export async function syncStreak(
  supabase: Client,
  userId: string,
  timeZone: string,
  now: Date,
): Promise<StreakView> {
  const today = localDate(now, timeZone);
  const { data: row, error } = await supabase
    .from("streak_state")
    .select("current, longest, last_closed, freeze_month, freezes_used")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(`Loading the streak failed: ${error.message}`);

  let state: StreakState = row
    ? {
        current: row.current,
        longest: row.longest,
        lastClosed: row.last_closed,
        freezeMonth: row.freeze_month,
        freezesUsed: row.freezes_used,
      }
    : startStreak(today);
  if (!row) {
    const created = await supabase
      .from("streak_state")
      .upsert(toRow(userId, state), {
        onConflict: "user_id",
        ignoreDuplicates: true,
      });
    if (created.error) {
      throw new Error(`Starting the streak failed: ${created.error.message}`);
    }
  }

  const counted = await countedDays(
    supabase,
    userId,
    timeZone,
    addDays(state.lastClosed, 1),
  );
  const closed = closeDays(state, today, counted);
  if (closed.days.length > 0) {
    const days = await supabase.from("streak_days").upsert(
      closed.days.map(({ day, status }) => ({
        user_id: userId,
        local_date: day,
        status,
      })),
      { onConflict: "user_id,local_date", ignoreDuplicates: true },
    );
    if (days.error) {
      throw new Error(`Saving streak days failed: ${days.error.message}`);
    }
    // Only move on from where this run started, so two runs at once
    // (cron and app) can't count a day twice.
    const saved = await supabase
      .from("streak_state")
      .update(toRow(userId, closed.state))
      .eq("user_id", userId)
      .eq("last_closed", state.lastClosed);
    if (saved.error) {
      throw new Error(`Saving the streak failed: ${saved.error.message}`);
    }
    state = closed.state;
  }

  // Recent closed days: yesterday for the freeze note, and the run before
  // the latest miss for the streak funeral (PLAN 3.13). Frozen days stretch
  // a streak a little, so this reaches well past the longest one.
  const { data: recent, error: recentError } = await supabase
    .from("streak_days")
    .select("local_date, status")
    .eq("user_id", userId)
    .gte("local_date", addDays(today, -(state.longest + 120)))
    .order("local_date", { ascending: false });
  if (recentError) {
    throw new Error(`Loading streak days failed: ${recentError.message}`);
  }
  const days = (recent ?? []).map((row) => ({
    day: row.local_date,
    status: row.status as DayStatus,
  }));
  const yesterday = addDays(today, -1);
  const todayCounted = counted.has(today);
  const shown = shownStreak(state, todayCounted);
  return {
    shown,
    longest: Math.max(state.longest, shown),
    freezesLeft: freezesLeft(state, today),
    todayCounted,
    yesterday: days.find((d) => d.day === yesterday)?.status,
    funeral: streakFuneral(days, today, shown),
  };
}

function toRow(userId: string, state: StreakState) {
  return {
    user_id: userId,
    current: state.current,
    longest: state.longest,
    last_closed: state.lastClosed,
    freeze_month: state.freezeMonth,
    freezes_used: state.freezesUsed,
  };
}
