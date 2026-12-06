import { connection } from "next/server";

import { isTopicComplete, type TopicFacts } from "@/lib/domain/progress";

import { createClient } from "./server";

/**
 * What the signed-in learner has done in each topic, keyed by topic ID.
 * Runs under RLS, so it only ever sees the learner's own rows. Returns an
 * empty map when signed out, when Supabase isn't configured, or if the
 * query fails (the Learn screen then shows no progress rather than an error).
 */
export async function getTopicFacts(): Promise<Map<string, TopicFacts>> {
  // Progress is per request: never let a build prerender it (Supabase
  // settings are runtime env vars, absent at build time).
  await connection();
  const facts = new Map<string, TopicFacts>();
  const supabase = await createClient();
  if (!supabase) return facts;

  const { data, error } = await supabase
    .from("topic_progress")
    .select("topic_id, explanation_read_at, exercises_done_at, quiz_passed_at");
  if (error) {
    console.error("Loading topic progress failed:", error.message);
    return facts;
  }

  for (const row of data) {
    facts.set(row.topic_id, {
      explanationRead: row.explanation_read_at !== null,
      exercisesDone: row.exercises_done_at !== null,
      quizPassed: row.quiz_passed_at !== null,
    });
  }
  return facts;
}

/** The steps the learner has ticked in one topic. */
export async function getStepsDone(topicId: string): Promise<Set<string>> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return new Set();
  const { data, error } = await supabase
    .from("step_progress")
    .select("step_key")
    .eq("topic_id", topicId);
  if (error) {
    console.error("Loading step progress failed:", error.message);
    return new Set();
  }
  return new Set(data.map((row) => row.step_key));
}

/** Ticks steps in a topic for the signed-in learner. Already-ticked stay. */
export async function tickSteps(
  topicId: string,
  stepKeys: string[],
): Promise<void> {
  const { supabase, userId } = await signedIn();
  const { error } = await supabase.from("step_progress").upsert(
    stepKeys.map((step_key) => ({
      user_id: userId,
      topic_id: topicId,
      step_key,
    })),
    { onConflict: "user_id,topic_id,step_key", ignoreDuplicates: true },
  );
  if (error) throw new Error(`Saving step progress failed: ${error.message}`);
}

/**
 * Records the moment a topic step was first done ('explanation_read_at'
 * and so on). Doing it again later keeps the first time.
 */
export async function markTopicStep(
  topicId: string,
  column: TopicStep,
): Promise<void> {
  const { supabase, userId } = await signedIn();
  const row = { user_id: userId, topic_id: topicId };
  const created = await supabase
    .from("topic_progress")
    .upsert(row, { onConflict: "user_id,topic_id", ignoreDuplicates: true });
  if (created.error) {
    throw new Error(`Saving topic progress failed: ${created.error.message}`);
  }
  const updated = await supabase
    .from("topic_progress")
    .update(stamp(column, new Date().toISOString()))
    .eq("user_id", userId)
    .eq("topic_id", topicId)
    .is(column, null);
  if (updated.error) {
    throw new Error(`Saving topic progress failed: ${updated.error.message}`);
  }
}

type TopicStep = "explanation_read_at" | "exercises_done_at" | "quiz_passed_at";

function stamp(column: TopicStep, at: string) {
  switch (column) {
    case "explanation_read_at":
      return { explanation_read_at: at };
    case "exercises_done_at":
      return { exercises_done_at: at };
    case "quiz_passed_at":
      return { quiz_passed_at: at };
  }
}

/** The Supabase client and user ID of the signed-in learner, or throws. */
export async function signedIn() {
  const supabase = await createClient();
  if (!supabase) throw new Error("Sign-in isn't set up.");
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) throw new Error("Not signed in.");
  return { supabase, userId };
}

/**
 * Records a finished topic quiz: keeps the best score, and stamps
 * quiz_passed_at the first time it's passed.
 */
export async function recordTopicQuiz(
  topicId: string,
  score: number,
  passed: boolean,
): Promise<void> {
  const { supabase, userId } = await signedIn();
  const { data, error } = await supabase
    .from("topic_progress")
    .select("best_quiz_score")
    .eq("topic_id", topicId)
    .maybeSingle();
  if (error) throw new Error(`Loading topic progress failed: ${error.message}`);

  const best = Math.max(score, data?.best_quiz_score ?? 0);
  const saved = await supabase
    .from("topic_progress")
    .upsert(
      { user_id: userId, topic_id: topicId, best_quiz_score: best },
      { onConflict: "user_id,topic_id" },
    );
  if (saved.error) {
    throw new Error(`Saving topic progress failed: ${saved.error.message}`);
  }
  if (passed) await markTopicStep(topicId, "quiz_passed_at");
}

/**
 * Stamps completed_at once every step of the topic is done (PLAN 3.1).
 * Returns true when this call completed the topic, for the celebration.
 */
export async function completeTopicIfDone(
  topicId: string,
  hasCalculations: boolean,
): Promise<boolean> {
  const { supabase, userId } = await signedIn();
  const { data, error } = await supabase
    .from("topic_progress")
    .select(
      "explanation_read_at, exercises_done_at, quiz_passed_at, completed_at",
    )
    .eq("topic_id", topicId)
    .maybeSingle();
  if (error) throw new Error(`Loading topic progress failed: ${error.message}`);
  if (!data || data.completed_at) return false;

  const facts = {
    explanationRead: data.explanation_read_at !== null,
    exercisesDone: data.exercises_done_at !== null,
    quizPassed: data.quiz_passed_at !== null,
  };
  if (!isTopicComplete(facts, hasCalculations)) return false;

  const updated = await supabase
    .from("topic_progress")
    .update({ completed_at: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("topic_id", topicId)
    .is("completed_at", null);
  if (updated.error) {
    throw new Error(`Saving topic progress failed: ${updated.error.message}`);
  }
  return true;
}
