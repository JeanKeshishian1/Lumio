"use server";

import { getAi } from "@/lib/ask/ai";
import {
  ASK_DAILY_LIMIT,
  ASK_MODEL,
  MAX_ANSWER_TOKENS,
  askMessages,
  cleanHistory,
  cleanQuestion,
  readAnswer,
} from "@/lib/ask/prompt";
import { getSubject, hasTopicFile, loadTopic } from "@/lib/content";
import { askedToday, logQuestion } from "@/lib/supabase/ask";

export type AskResult =
  | { ok: true; answer: string; left: number }
  | { ok: false; error: string; left?: number };

/**
 * Ask Papatya a question about a topic (PLAN 3.12). Checks the daily limit
 * first and counts the question before calling Workers AI, so a burst of
 * taps can't go over the free tier.
 */
export async function askPapatya(
  topicId: string,
  rawQuestion: unknown,
  rawHistory: unknown,
): Promise<AskResult> {
  const question = cleanQuestion(rawQuestion);
  if (!question) return { ok: false, error: "Ask a question first." };
  if (typeof topicId !== "string" || !hasTopicFile(topicId)) {
    return { ok: false, error: "That topic doesn't exist." };
  }
  const ai = getAi();
  if (!ai) {
    return { ok: false, error: "Ask Papatya isn't available here." };
  }
  const usage = await askedToday();
  if (!usage) {
    return { ok: false, error: "Couldn't check today's questions. Try again." };
  }
  if (usage.count >= ASK_DAILY_LIMIT) {
    return {
      ok: false,
      error: `That's all ${ASK_DAILY_LIMIT} questions for today. Papatya is back tomorrow.`,
      left: 0,
    };
  }
  const topic = await loadTopic(topicId);
  const subject = getSubject(topicId.split(".")[0]);
  if (!topic || !subject)
    return { ok: false, error: "That topic doesn't exist." };
  if (!(await logQuestion(topicId, usage.today))) {
    return { ok: false, error: "Couldn't send that. Try again." };
  }
  const left = ASK_DAILY_LIMIT - usage.count - 1;

  try {
    const result = await ai.run(ASK_MODEL, {
      messages: askMessages(
        {
          title: topic.title,
          subjectTitle: subject.title,
          parts: topic.explanation.sections,
          keyPoints: topic.explanation.keyPoints,
        },
        cleanHistory(rawHistory),
        question,
      ),
      max_completion_tokens: MAX_ANSWER_TOKENS,
    });
    const answer = readAnswer(result);
    if (!answer) {
      return { ok: false, error: "Papatya couldn't answer that one.", left };
    }
    return { ok: true, answer, left };
  } catch (err) {
    console.error("Ask Papatya failed:", err);
    return {
      ok: false,
      error:
        "Papatya can't answer right now (the free daily allowance may be used up). Try again later.",
      left,
    };
  }
}
