/**
 * Ask Papatya (docs/PLAN.md 3.12): questions about one topic, answered by a
 * model on Cloudflare Workers AI's free tier. The one place the app calls an
 * AI at runtime. Pure: building the prompt and reading the answer.
 */

/**
 * Models the Workers Free plan can run, tried in order: a capable one
 * first, then a small, plain one if the first gives no answer.
 */
export const ASK_MODELS = [
  "@cf/google/gemma-4-26b-a4b-it",
  "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
] as const;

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

/** Longest answer, in tokens (room for a model that thinks first). */
export const MAX_ANSWER_TOKENS = 1024;

/** What each model is sent besides the messages. Thinking is turned off. */
export function askOptions(model: string): Record<string, unknown> {
  return model.includes("gemma")
    ? {
        max_completion_tokens: MAX_ANSWER_TOKENS,
        chat_template_kwargs: { enable_thinking: false },
      }
    : { max_tokens: MAX_ANSWER_TOKENS };
}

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

/** Text from a message's content: a string, or a list of text parts. */
function contentText(content: unknown): string | undefined {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    const text = content
      .map((part) =>
        typeof part === "string"
          ? part
          : typeof part === "object" && part !== null && "text" in part
            ? String((part as { text: unknown }).text)
            : "",
      )
      .join("");
    return text || undefined;
  }
  return undefined;
}

/**
 * The answer text from a Workers AI result. Models answer as { response },
 * OpenAI style { choices: [{ message: { content } }] } (content may be a
 * list of parts), or wrapped in { result }. Any thinking is left out.
 */
export function readAnswer(result: unknown): string | undefined {
  if (typeof result !== "object" || result === null) return undefined;
  const r = result as {
    response?: unknown;
    result?: unknown;
    choices?: { message?: { content?: unknown }; text?: unknown }[];
  };
  if (r.result !== undefined && r.response === undefined && !r.choices) {
    return readAnswer(r.result);
  }
  const choice = r.choices?.[0];
  const raw =
    contentText(r.response) ??
    contentText(choice?.message?.content) ??
    contentText(choice?.text);
  if (raw === undefined) return undefined;
  const answer = raw
    .replace(/<think>[\s\S]*?<\/think>/g, "")
    .replace(/<\|channel\|>thought[\s\S]*?<channel\|>/g, "")
    .trim();
  return answer || undefined;
}

/** A short description of a result's shape, for the Worker's logs. */
export function describeResult(result: unknown): string {
  try {
    return JSON.stringify(result, (_key, value: unknown) =>
      typeof value === "string" && value.length > 120
        ? `${value.slice(0, 120)}…`
        : value,
    ).slice(0, 1_500);
  } catch {
    return String(result);
  }
}
