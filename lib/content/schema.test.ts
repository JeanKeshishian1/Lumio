import { describe, expect, it } from "vitest";

import { QuestionSchema, QuizBankSchema, TopicSchema } from "./schema";
import {
  quizBankFixture,
  singleQuestion,
  topicFixture,
} from "./testing/fixtures";

/** The error messages a failed parse reports, joined with their paths. */
function issues(result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) {
  return (result.error?.issues ?? []).map(
    (i) => `${i.path.join(".")}: ${i.message}`,
  );
}

describe("TopicSchema", () => {
  it("accepts a complete topic", () => {
    const result = TopicSchema.safeParse(topicFixture());
    expect(issues(result)).toEqual([]);
  });

  it("rejects IDs that belong to another topic", () => {
    const topic = topicFixture();
    topic.flashcards[0].id = "chem.general.t02.f01";
    expect(issues(TopicSchema.safeParse(topic))).toEqual([
      'flashcards.0.id: ID must start with "chem.general.t01."',
    ]);
  });

  it("rejects a chapter outside the topic's section", () => {
    const topic = topicFixture();
    topic.chapterId = "chem.organic.c01";
    expect(issues(TopicSchema.safeParse(topic))).toEqual([
      "chapterId: is not in the topic's section",
    ]);
  });

  it("needs 5 to 8 exercises on calculation topics and none elsewhere", () => {
    const short = topicFixture();
    short.exercises = short.exercises.slice(0, 4);
    expect(issues(TopicSchema.safeParse(short))).toEqual([
      "exercises: calculation topics need 5 to 8 exercises",
    ]);

    const noCalc = topicFixture();
    noCalc.hasCalculations = false;
    expect(issues(TopicSchema.safeParse(noCalc))).toEqual([
      "exercises: only calculation topics have exercises",
    ]);
  });

  it("counts only active questions toward the 10 to 15 bank size", () => {
    const topic = topicFixture();
    topic.questions[0] = { ...topic.questions[0], retired: true };
    expect(issues(TopicSchema.safeParse(topic))).toEqual([
      "questions: the quiz bank needs 10 to 15 active questions",
    ]);
  });

  it("rejects question types missing from quizFormat", () => {
    const topic = topicFixture();
    topic.quizFormat = ["single"];
    expect(issues(TopicSchema.safeParse(topic))).toEqual([
      'questions.9.type: "numeric" is not in quizFormat',
    ]);
  });

  it("needs a review date once content is reviewed", () => {
    const topic = topicFixture();
    topic.review = { status: "reviewed" };
    expect(issues(TopicSchema.safeParse(topic))).toEqual([
      "review.reviewedAt: reviewed content needs reviewedAt",
    ]);
    topic.review = {
      status: "reviewed",
      reviewedBy: "Claude",
      reviewedAt: "2026-12-06",
    };
    expect(TopicSchema.safeParse(topic).success).toBe(true);
  });
});

describe("QuestionSchema", () => {
  const id = "chem.general.t01.q01";

  it("checks choice answers are indexes into the options", () => {
    expect(
      QuestionSchema.safeParse({ ...singleQuestion(id), answer: 3 }).success,
    ).toBe(false);
    expect(
      QuestionSchema.safeParse({
        ...singleQuestion(id),
        type: "multiple",
        answer: [0, 0],
      }).success,
    ).toBe(false);
  });

  it("needs every option to carry an explanation", () => {
    const question = singleQuestion(id);
    if (question.type !== "single") throw new Error("fixture changed");
    question.options[2] = { text: "2", explanation: " " };
    expect(QuestionSchema.safeParse(question).success).toBe(false);
  });

  it("needs a blank in fill-in-the-blank prompts", () => {
    const base = {
      id,
      explanation: "Because.",
      difficulty: 1,
      answer: ["methane"],
    };
    const fill = { ...base, type: "fill_blank" };
    expect(
      QuestionSchema.safeParse({ ...fill, prompt: "CH4 is called ___." })
        .success,
    ).toBe(true);
    expect(
      QuestionSchema.safeParse({ ...fill, prompt: "Name CH4." }).success,
    ).toBe(false);
  });

  it("rejects unknown question types and malformed IDs", () => {
    expect(
      QuestionSchema.safeParse({ ...singleQuestion(id), type: "essay" })
        .success,
    ).toBe(false);
    expect(
      QuestionSchema.safeParse(singleQuestion("chem.general.t1.q1")).success,
    ).toBe(false);
  });
});

describe("QuizBankSchema", () => {
  it("accepts a pair bank", () => {
    expect(issues(QuizBankSchema.safeParse(quizBankFixture()))).toEqual([]);
  });

  it("keeps the kind in line with the bank ID", () => {
    const bank = { ...quizBankFixture(), kind: "chapter" as const };
    expect(issues(QuizBankSchema.safeParse(bank))).toEqual([
      'kind: a bank with this ID is a "pair" bank',
    ]);
  });

  it("accepts section exam banks", () => {
    const bank = {
      ...quizBankFixture(),
      id: "chem.general.exam",
      kind: "exam" as const,
      questions: [singleQuestion("chem.general.exam.q01")],
    };
    expect(issues(QuizBankSchema.safeParse(bank))).toEqual([]);
  });
});
