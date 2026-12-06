import { connection } from "next/server";

import type { TopicFacts } from "@/lib/domain/progress";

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
