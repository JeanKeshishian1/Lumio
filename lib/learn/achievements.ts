import { connection } from "next/server";

import { listTopics, SUBJECT_IDS } from "@/lib/content";
import { badges, type Badge } from "@/lib/domain/badges";
import { localHour } from "@/lib/domain/dates";
import { mysteryBonusDays } from "@/lib/domain/mystery";
import type { ShameFacts } from "@/lib/domain/shame";
import { levelFor, totalXp, type Level } from "@/lib/domain/xp";
import { timeZoneOf } from "@/lib/supabase/review";
import { createClient } from "@/lib/supabase/server";

export type Achievements = {
  xp: number;
  level: Level;
  badges: Badge[];
  /** Saved-work facts for savage mode's fake achievements (PLAN 3.12). */
  shame: Pick<ShameFacts, "streakDays" | "quizzes" | "longestStreak">;
};

/**
 * The signed-in learner's XP, level and badges (PLAN 3.7), worked out
 * from their saved work. Undefined when signed out or if loading fails.
 */
export async function getAchievements(): Promise<Achievements | undefined> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return undefined;
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return undefined;

  const [sections, attempts, topics, mastered, state, days, focus, zone] =
    await Promise.all([
      supabase
        .from("step_progress")
        .select("step_key", { count: "exact", head: true })
        .like("step_key", "explanation.%"),
      supabase
        .from("quiz_attempts")
        .select(
          "kind, scope_id, passed, question_count, correct_count, finished_at",
        ),
      supabase
        .from("topic_progress")
        .select("topic_id")
        .not("completed_at", "is", null),
      supabase
        .from("review_items")
        .select("item_id", { count: "exact", head: true })
        .eq("kind", "question")
        .not("mastered_at", "is", null),
      supabase.from("streak_state").select("longest").maybeSingle(),
      supabase
        .from("streak_days")
        .select("status")
        .order("local_date", { ascending: true }),
      supabase
        .from("pomodoro_sessions")
        .select("started_at", { count: "exact", head: true }),
      timeZoneOf(supabase),
    ]);
  const error =
    sections.error ??
    attempts.error ??
    topics.error ??
    mastered.error ??
    state.error ??
    days.error ??
    focus.error;
  if (error) {
    console.error("Loading achievements failed:", error.message);
    return undefined;
  }

  const quizzes = attempts.data ?? [];
  const passed = (kind: string) =>
    new Set(
      quizzes.filter((a) => a.kind === kind && a.passed).map((a) => a.scope_id),
    ).size;
  const correct = (review: boolean) =>
    quizzes
      .filter((a) => (a.kind === "review") === review)
      .reduce((sum, a) => sum + a.correct_count, 0);
  const done = new Set((topics.data ?? []).map((t) => t.topic_id));

  const xp = totalXp({
    sectionsRead: sections.count ?? 0,
    correctAnswers: correct(false),
    topicsCompleted: done.size,
    chapterQuizzesPassed: passed("chapter"),
    sectionExamsPassed: passed("section"),
    reviewsCleared: correct(true),
    pomodoros: focus.count ?? 0,
    mysteryBonuses: mysteryBonusDays(
      quizzes.map((a) => ({
        scopeId: a.scope_id,
        passed: a.passed,
        finishedAt: a.finished_at,
      })),
    ),
  });

  const quizHours = quizzes.map((a) =>
    localHour(new Date(a.finished_at), zone),
  );
  const streakDays = (days.data ?? []).map(
    (d) => d.status as "active" | "frozen" | "missed",
  );
  return {
    xp,
    level: levelFor(xp),
    shame: {
      streakDays,
      quizzes: quizzes
        .filter((a) => a.kind !== "review" && a.kind !== "quick")
        .map((a) => ({
          passed: a.passed,
          questionCount: a.question_count,
          correctCount: a.correct_count,
          hour: localHour(new Date(a.finished_at), zone),
        })),
      longestStreak: state.data?.longest ?? 0,
    },
    badges: badges({
      topicsCompleted: done.size,
      chapterQuizzesPassed: passed("chapter"),
      sectionExamsPassed: passed("section"),
      subjectsDone: SUBJECT_IDS.filter((id) =>
        listTopics(id).every((entry) => done.has(entry.topic.id)),
      ).length,
      longestStreak: state.data?.longest ?? 0,
      perfectQuiz: quizzes.some(
        (a) =>
          a.kind !== "review" &&
          a.question_count >= 5 &&
          a.correct_count === a.question_count,
      ),
      mistakesMastered: mastered.count ?? 0,
      quizHours,
      streakDays,
    }),
  };
}
