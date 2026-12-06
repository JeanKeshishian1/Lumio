import type { Json } from "./database.types";
import { signedIn } from "./progress";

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
