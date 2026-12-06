import { connection } from "next/server";

import type { Json } from "./database.types";
import { signedIn } from "./progress";
import { createClient } from "./server";

export type GradedAnswer = {
  questionId: string;
  given: NonNullable<Json>;
  correct: boolean;
};

/** Saves a finished quiz and its answers for the signed-in learner. */
export async function saveQuizAttempt(attempt: {
  kind: "topic" | "pair" | "chapter" | "section" | "mock" | "quick";
  scopeId: string;
  answers: GradedAnswer[];
  score: number;
  passed: boolean;
  startedAt?: string;
}): Promise<void> {
  const { supabase, userId } = await signedIn();
  const { data, error } = await supabase
    .from("quiz_attempts")
    .insert({
      user_id: userId,
      kind: attempt.kind,
      scope_id: attempt.scopeId,
      question_count: attempt.answers.length,
      correct_count: attempt.answers.filter((a) => a.correct).length,
      score: attempt.score,
      passed: attempt.passed,
      started_at: attempt.startedAt ?? null,
    })
    .select("id")
    .single();
  if (error) throw new Error(`Saving the quiz failed: ${error.message}`);

  const answers = await supabase.from("quiz_answers").insert(
    attempt.answers.map((answer) => ({
      attempt_id: data.id,
      user_id: userId,
      question_id: answer.questionId,
      given: answer.given,
      correct: answer.correct,
    })),
  );
  if (answers.error) {
    throw new Error(`Saving the answers failed: ${answers.error.message}`);
  }
}

/** Ladder quiz banks (pair and chapter) the learner has passed. */
export async function getLadderPassed(): Promise<Set<string>> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return new Set();
  const { data, error } = await supabase
    .from("quiz_attempts")
    .select("scope_id")
    .in("kind", ["pair", "chapter"])
    .eq("passed", true);
  if (error) {
    console.error("Loading ladder quizzes failed:", error.message);
    return new Set();
  }
  return new Set(data.map((row) => row.scope_id));
}
