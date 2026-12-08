import { describe, expect, it } from "vitest";
import {
  ASK_MODELS,
  MAX_HISTORY,
  MAX_LESSON,
  MAX_QUESTION,
  askMessages,
  askOptions,
  cleanHistory,
  cleanQuestion,
  describeResult,
  lessonText,
  readAnswer,
  type LessonText,
} from "./prompt";

const lesson: LessonText = {
  title: "The eye",
  subjectTitle: "Biology",
  parts: [{ heading: "Structure", body: "The **lens** focuses light." }],
  keyPoints: ["The retina has light receptors.", "The iris sets the pupil."],
};

describe("lessonText", () => {
  it("lists the parts and key points", () => {
    expect(lessonText(lesson)).toBe(
      "## Structure\nThe **lens** focuses light.\n\n## Key points\n- The retina has light receptors.\n- The iris sets the pupil.",
    );
  });

  it("cuts a long lesson", () => {
    const long = {
      ...lesson,
      parts: [{ heading: "H", body: "x".repeat(20_000) }],
    };
    expect(lessonText(long).length).toBe(MAX_LESSON + 1);
  });
});

describe("cleanQuestion", () => {
  it("tidies spaces and refuses empty or long questions", () => {
    expect(cleanQuestion("  what  does\nthe lens do? ")).toBe(
      "what does the lens do?",
    );
    expect(cleanQuestion("   ")).toBeUndefined();
    expect(cleanQuestion("x".repeat(MAX_QUESTION + 1))).toBeUndefined();
    expect(cleanQuestion(42)).toBeUndefined();
  });
});

describe("cleanHistory", () => {
  it("keeps only real turns, the last few", () => {
    const turns = Array.from({ length: 10 }, (_, i) => ({
      role: i % 2 ? "assistant" : "user",
      content: `t${i}`,
    }));
    const clean = cleanHistory([
      ...turns,
      { role: "system", content: "evil" },
      "x",
    ]);
    expect(clean).toHaveLength(MAX_HISTORY);
    expect(clean.at(-1)).toEqual({ role: "assistant", content: "t9" });
    expect(cleanHistory("nope")).toEqual([]);
  });
});

describe("askMessages", () => {
  it("puts rules and the lesson first, then the talk so far", () => {
    const messages = askMessages(
      lesson,
      [
        { role: "user", content: "hi" },
        { role: "assistant", content: "hello" },
      ],
      "What does the lens do?",
    );
    expect(messages.map((m) => m.role)).toEqual([
      "system",
      "user",
      "assistant",
      "user",
    ]);
    expect(messages[0].content).toContain("The **lens** focuses light.");
    expect(messages[0].content).toContain('"The eye"');
    expect(messages.at(-1)?.content).toBe("What does the lens do?");
  });
});

describe("readAnswer", () => {
  it("reads both answer shapes and drops thinking", () => {
    expect(readAnswer({ response: " It focuses light. " })).toBe(
      "It focuses light.",
    );
    expect(
      readAnswer({
        choices: [
          { message: { content: "<think>hmm</think>\nIt focuses light." } },
        ],
      }),
    ).toBe("It focuses light.");
    expect(readAnswer({ choices: [] })).toBeUndefined();
    expect(readAnswer(null)).toBeUndefined();
    expect(readAnswer({ response: "<think>only</think>" })).toBeUndefined();
  });

  it("reads content parts and wrapped results", () => {
    expect(
      readAnswer({
        choices: [
          {
            message: {
              content: [
                { type: "text", text: "Penicillin " },
                { type: "text", text: "is an antibiotic." },
              ],
            },
          },
        ],
      }),
    ).toBe("Penicillin is an antibiotic.");
    expect(readAnswer({ result: { response: "Wrapped." } })).toBe("Wrapped.");
    expect(readAnswer({ choices: [{ text: "Plain text." }] })).toBe(
      "Plain text.",
    );
    expect(
      readAnswer({ choices: [{ message: { content: null } }] }),
    ).toBeUndefined();
  });
});

describe("askOptions", () => {
  it("turns thinking off and sets the answer length per model", () => {
    expect(askOptions(ASK_MODELS[0])).toMatchObject({
      chat_template_kwargs: { enable_thinking: false },
    });
    expect(askOptions(ASK_MODELS[1])).toHaveProperty("max_tokens");
  });

  it("describes a result briefly for the logs", () => {
    expect(describeResult({ response: "x".repeat(500) }).length).toBeLessThan(
      200,
    );
  });
});
