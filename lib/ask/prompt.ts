/**
 * Ask Papatya (docs/PLAN.md 3.12): questions about one topic, answered by a
 * model on Cloudflare Workers AI's free tier. The one place the app calls an
 * AI at runtime. Pure: building the prompt and reading the answer.
 */

/** A small, capable model that the Workers Free plan can run. */
export const ASK_MODEL = "@cf/google/gemma-4-26b-a4b-it";

/**
 * Questions a learner may ask a day. About 40 neurons each, so even two
 * accounts stay far inside the free 10,000 neurons a day.
 */
export const ASK_DAILY_LIMIT = 30;

/** Longest question, in characters. */
export const MAX_QUESTION = 400;

/** Earlier turns sent along, so follow-up questions make sense. */
export const MAX_HISTORY = 6;

/** Lesson text sent along, in characters (about 3,000 tokens). */
export const MAX_LESSON = 12_000;

/** Longest answer, in tokens. */
export const MAX_ANSWER_TOKENS = 500;

export type AskTurn = { role: "user" | "assistant"; content: string };

export type LessonText = {
  title: string;
  subjectTitle: string;
  parts: { heading: string; body: string }[];
  keyPoints: string[];
};

/** The lesson as plain text, cut to fit. */
export function lessonText(lesson: LessonText): string {
  const text = [
    ...lesson.parts.map((p) => `## ${p.heading}\n${p.body}`),
    `## Key points\n${lesson.keyPoints.map((k) => `- ${k}`).join("\n")}`,
  ].join("\n\n");
  return text.length > MAX_LESSON ? `${text.slice(0, MAX_LESSON)}…` : text;
}

/** A question tidied up, or undefined when empty or too long. */
export function cleanQuestion(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const question = raw.replace(/\s+/g, " ").trim();
  if (!question || question.length > MAX_QUESTION) return undefined;
  return question;
}

/** Earlier turns, checked and trimmed to the last few. */
export function cleanHistory(raw: unknown): AskTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (t): t is AskTurn =>
        typeof t === "object" &&
        t !== null &&
        (t.role === "user" || t.role === "assistant") &&
        typeof t.content === "string",
    )
    .map((t) => ({ role: t.role, content: t.content.slice(0, 2_000) }))
    .slice(-MAX_HISTORY);
}

/** The messages for the model: rules and lesson, earlier turns, the question. */
export function askMessages(
  lesson: LessonText,
  history: readonly AskTurn[],
  question: string,
): { role: "system" | "user" | "assistant"; content: string }[] {
  const system = [
    `You are Papatya, a friendly daisy who helps one learner study ${lesson.subjectTitle} for a pre-medical university entrance exam.`,
    `The learner is reading the lesson "${lesson.title}", given below.`,
    "Answer their question about this topic clearly and briefly (under 150 words), at entrance-exam level, in English.",
    "Base your answer on the lesson. You may add well-established textbook facts that help, but never contradict the lesson.",
    "If you are not sure, say so. If the question has nothing to do with biology or chemistry, say kindly that you can only help with the topic.",
    "Use short paragraphs or a short list, with **bold** for key terms. No tables, no headings, no links.",
    "",
    "LESSON",
    lessonText(lesson),
  ].join("\n");
  return [
    { role: "system", content: system },
    ...history,
    { role: "user", content: question },
  ];
}

/**
 * The answer text from a Workers AI result. Models answer either as
 * { response } or OpenAI style { choices: [{ message: { content } }] };
 * any thinking is left out.
 */
export function readAnswer(result: unknown): string | undefined {
  if (typeof result !== "object" || result === null) return undefined;
  const r = result as {
    response?: unknown;
    choices?: { message?: { content?: unknown } }[];
  };
  const raw =
    typeof r.response === "string"
      ? r.response
      : r.choices?.[0]?.message?.content;
  if (typeof raw !== "string") return undefined;
  const answer = raw.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  return answer || undefined;
}
