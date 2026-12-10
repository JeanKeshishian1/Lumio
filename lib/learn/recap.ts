import { connection } from "next/server";

import { getTopicEntry } from "@/lib/content";
import { addDays } from "@/lib/domain/dates";
import { catchUpPlan, type CatchUp } from "@/lib/domain/pace";
import { buildRecap, recapWeek, weekOf, type Recap } from "@/lib/domain/recap";
import { countedDays } from "@/lib/supabase/streak";
import { createClient } from "@/lib/supabase/server";

import { getStudyPlan, type SubjectPlanView } from "./schedule";
import { getStreak } from "./streak";

export type RecapView = Recap & {
  topics: { id: string; subjectId: string; title: string }[];
  /** The week before, for "more than last week". */
  previousMinutes: number;
  subjects: (SubjectPlanView & { catchUp?: CatchUp })[];
  streak: number;
  /** The longest streak so far, for the share card. */
  bestStreak: number;
  isThisWeek: boolean;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * The weekly recap for the signed-in learner (PLAN 3.12): the week holding
 * `date` (a local date), or by default the week ending on the latest Sunday.
 * Undefined when signed out.
 */
export async function getRecap(date?: string): Promise<RecapView | undefined> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return undefined;
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  const plan = await getStudyPlan();
  if (!userId || !plan) return undefined;

  const zone = plan.settings.timeZone;
  const today = plan.today;
  let week = recapWeek(today);
  if (date && DATE.test(date) && date <= today) week = weekOf(date);
  const previous = weekOf(addDays(week.start, -7));
  const since = `${addDays(previous.start, -1)}T00:00:00Z`;
  const until = `${addDays(week.end, 2)}T00:00:00Z`;

  const [completed, quizzes, focus, counted, streak] = await Promise.all([
    supabase
      .from("topic_progress")
      .select("topic_id, completed_at")
      .gte("completed_at", since)
      .lt("completed_at", until),
    supabase
      .from("quiz_attempts")
      .select("finished_at, score")
      .gte("finished_at", since)
      .lt("finished_at", until),
    supabase
      .from("pomodoro_sessions")
      .select("finished_at, minutes")
      .gte("finished_at", since)
      .lt("finished_at", until),
    countedDays(supabase, userId, zone, week.start),
    getStreak(),
  ]);

  const input = {
    timeZone: zone,
    weekly: plan.settings.weekly,
    subjects: plan.work,
    completed: (completed.data ?? []).flatMap((r) =>
      r.completed_at ? [[r.topic_id, r.completed_at] as const] : [],
    ),
    quizzes: (quizzes.data ?? []).map((r) => ({
      at: r.finished_at,
      score: r.score,
    })),
    focus: (focus.data ?? []).map((r) => ({
      at: r.finished_at,
      minutes: r.minutes,
    })),
    countedDays: counted,
  };
  const recap = buildRecap({ ...input, week });
  const before = buildRecap({ ...input, week: previous });

  return {
    ...recap,
    topics: recap.topicsCompleted.map((id) => {
      const entry = getTopicEntry(id);
      return {
        id,
        subjectId: entry?.subject.id ?? id.split(".")[0],
        title: entry?.topic.title ?? id,
      };
    }),
    previousMinutes: before.studyMinutes,
    subjects: plan.subjects.map((s) => ({
      ...s,
      catchUp: catchUpPlan(s, today, plan.settings.weekly),
    })),
    streak: streak?.shown ?? 0,
    bestStreak: streak?.longest ?? 0,
    isThisWeek: week.end >= today,
  };
}
