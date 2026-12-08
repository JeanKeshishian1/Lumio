/**
 * Zod schemas for everything under `content/` (docs/PLAN.md 5.1).
 *
 * The schemas check the shape of one file and the rules that only need that
 * file (ID prefixes, answer indexes in range, counts). Rules that span several
 * files (every syllabus topic has a file, IDs unique across files, ladder bank
 * sizes) belong to `npm run content:check`.
 */
import { z } from "zod";

import { ID_PATTERNS, SUBJECT_IDS } from "./ids";

const text = z.string().trim().min(1);
const id = (pattern: RegExp, what: string) =>
  z.string().regex(pattern, `Not a valid ${what} ID`);

export const topicId = id(ID_PATTERNS.topic, "topic");
export const chapterId = id(ID_PATTERNS.chapter, "chapter");
export const sectionId = id(ID_PATTERNS.section, "section");
export const subjectId = z.enum(SUBJECT_IDS);

// ---------------------------------------------------------------------------
// Syllabus: subjects → sections → chapters → topics, in PDF order.
// ---------------------------------------------------------------------------

export const SyllabusTopicSchema = z.object({
  id: topicId,
  /** The topic's number in the PDF. */
  number: z.int().positive(),
  /** Short title shown in the app. */
  title: text,
  /** The PDF line, verbatim, so the topic can be traced back to its source. */
  pdfText: text,
  /** Bullet points under the topic in the PDF, if any. */
  subtopics: z.array(text),
});

export const ChapterSchema = z.object({
  id: chapterId,
  title: text,
  topics: z.array(SyllabusTopicSchema).min(2).max(4),
});

export const SectionSchema = z.object({
  id: sectionId,
  title: text,
  /** The section heading as written in the PDF. */
  pdfHeading: text,
  chapters: z.array(ChapterSchema).min(1),
});

export const SubjectSchema = z.object({
  id: subjectId,
  title: text,
  /** The PDF the subject's syllabus comes from. */
  source: text,
  sections: z.array(SectionSchema).min(1),
});

export const SyllabusSchema = z.object({
  version: z.literal(1),
  subjects: z.array(SubjectSchema).min(1),
});

// ---------------------------------------------------------------------------
// Questions (docs/PLAN.md 3.2). One shape per question type.
// ---------------------------------------------------------------------------

export const QUESTION_TYPES = [
  "single",
  "multiple",
  "true_false",
  "matching",
  "ordering",
  "fill_blank",
  "numeric",
  "diagram_label",
  "multi_step",
] as const;
export const QuestionTypeSchema = z.enum(QUESTION_TYPES);

/** A choice option. Every option explains why it is right or wrong. */
const OptionSchema = z.object({ text, explanation: text });

/**
 * A numeric answer. `tolerance` is absolute, in `unit`. `check` is the
 * arithmetic the answer comes from (e.g. "0.5 * 22.4"); content:check
 * recomputes it so a typo in the answer can't slip through.
 */
const numericAnswer = {
  answer: z.number().finite(),
  unit: z.string().trim(),
  tolerance: z.number().nonnegative(),
  check: text,
};

const questionBase = {
  id: id(ID_PATTERNS.question, "question"),
  prompt: text,
  /** Why the right answer is right. Shown right after answering. */
  explanation: text,
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  tags: z.array(text).default([]),
  /** Retired questions stay in the file so their IDs never come back. */
  retired: z.boolean().optional(),
};

const answerInRange = (index: number, options: unknown[]) =>
  index < options.length;

const SingleChoiceSchema = z
  .object({
    ...questionBase,
    type: z.literal("single"),
    options: z.array(OptionSchema).min(2).max(6),
    /** Index into `options`. */
    answer: z.int().nonnegative(),
  })
  .refine((q) => answerInRange(q.answer, q.options), {
    message: "answer is not an index into options",
    path: ["answer"],
  });

const MultipleChoiceSchema = z
  .object({
    ...questionBase,
    type: z.literal("multiple"),
    options: z.array(OptionSchema).min(3).max(8),
    /** Indexes into `options` of every correct option. */
    answer: z.array(z.int().nonnegative()).min(1),
  })
  .refine((q) => q.answer.every((i) => answerInRange(i, q.options)), {
    message: "answer has an index outside options",
    path: ["answer"],
  })
  .refine((q) => new Set(q.answer).size === q.answer.length, {
    message: "answer lists an index twice",
    path: ["answer"],
  });

const TrueFalseSchema = z.object({
  ...questionBase,
  type: z.literal("true_false"),
  answer: z.boolean(),
});

const MatchingSchema = z.object({
  ...questionBase,
  type: z.literal("matching"),
  /** Correct pairs; the app shuffles the right-hand side. */
  pairs: z
    .array(z.object({ left: text, right: text }))
    .min(3)
    .max(8),
});

const OrderingSchema = z.object({
  ...questionBase,
  type: z.literal("ordering"),
  /** Items in the correct order; the app shuffles them. */
  items: z.array(text).min(3).max(8),
});

const FillBlankSchema = z
  .object({
    ...questionBase,
    type: z.literal("fill_blank"),
    /** Accepted answers, compared ignoring case and extra spaces. */
    answer: z.array(text).min(1),
  })
  .refine((q) => q.prompt.includes("___"), {
    message: 'prompt needs a "___" blank',
    path: ["prompt"],
  });

const NumericSchema = z.object({
  ...questionBase,
  type: z.literal("numeric"),
  ...numericAnswer,
});

const DiagramLabelSchema = z.object({
  ...questionBase,
  type: z.literal("diagram_label"),
  /** Name of the line-art SVG under content/figures/. */
  figure: text,
  /** Each SVG region (element id) and the label it should get. */
  parts: z.array(z.object({ region: text, label: text })).min(2),
});

const MultiStepSchema = z.object({
  ...questionBase,
  type: z.literal("multi_step"),
  steps: z
    .array(z.object({ prompt: text, ...numericAnswer }))
    .min(2)
    .max(5),
});

export const QuestionSchema = z.discriminatedUnion("type", [
  SingleChoiceSchema,
  MultipleChoiceSchema,
  TrueFalseSchema,
  MatchingSchema,
  OrderingSchema,
  FillBlankSchema,
  NumericSchema,
  DiagramLabelSchema,
  MultiStepSchema,
]);

// ---------------------------------------------------------------------------
// Topic files: content/<subject>/<section>/<topic-id>.json
// ---------------------------------------------------------------------------

export const ReviewSchema = z
  .object({
    status: z.enum(["draft", "reviewed"]),
    reviewedBy: text.optional(),
    reviewedAt: z.iso.date().optional(),
  })
  .refine((r) => r.status === "draft" || r.reviewedAt !== undefined, {
    message: "reviewed content needs reviewedAt",
    path: ["reviewedAt"],
  });

export const FlashcardSchema = z.object({
  id: id(ID_PATTERNS.flashcard, "flashcard"),
  front: text,
  back: text,
});

export const ExerciseSchema = z.object({
  id: id(ID_PATTERNS.exercise, "exercise"),
  prompt: text,
  ...numericAnswer,
  hints: z.array(text).max(2),
  /** Step-by-step worked solution, in Markdown. */
  solution: text,
});

/**
 * A picture shown under an explanation section (docs/PLAN.md 3.1): a line-art
 * SVG under content/figures/, drawn with the figure tokens so it follows the
 * theme. Only where seeing the thing helps; at most MAX_FIGURES_PER_TOPIC.
 */
export const FigureSchema = z.object({
  /** File name under content/figures/, e.g. "bio.body.t09.heart.svg". */
  file: z
    .string()
    .regex(
      /^[a-z0-9][a-z0-9.-]*\.svg$/,
      "figure file must be a lowercase .svg name",
    ),
  /** What the picture shows, for screen readers. One or two sentences. */
  alt: text,
  /** Short caption shown under the picture. */
  caption: text.optional(),
  /**
   * Parts the learner can practise naming (tap-to-name and a mini quiz,
   * PLAN 3.12): each is one of the drawing's own labels, as written there
   * (a label wrapped over two lines is written as one).
   */
  labels: z.array(text).min(4).optional(),
});

export const ExplanationSectionSchema = z.object({
  heading: text,
  /** Markdown. */
  body: text,
  figure: FigureSchema.optional(),
});

/** Questions that still count: retired ones stay in the file but are skipped. */
const active = <T extends { retired?: boolean }>(items: T[]) =>
  items.filter((item) => !item.retired);

export const TopicSchema = z
  .object({
    id: topicId,
    subjectId,
    sectionId,
    chapterId,
    number: z.int().positive(),
    title: text,
    subtopics: z.array(text),
    hasCalculations: z.boolean(),
    effort: z.enum(["light", "medium", "heavy"]),
    /** The question types this topic's quizzes use. */
    quizFormat: z.array(QuestionTypeSchema).min(1),
    explanation: z.object({
      sections: z.array(ExplanationSectionSchema).min(1),
      keyPoints: z.array(text).min(3),
    }),
    flashcards: z.array(FlashcardSchema).min(6).max(15),
    exercises: z.array(ExerciseSchema),
    questions: z.array(QuestionSchema),
    /** Which PDF line(s) the topic covers. */
    sources: z.array(text).min(1),
    review: ReviewSchema,
  })
  .superRefine((topic, ctx) => {
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });

    const prefix = `${topic.id}.`;
    for (const key of ["flashcards", "exercises", "questions"] as const) {
      topic[key].forEach((item, i) => {
        if (!item.id.startsWith(prefix)) {
          issue([key, i, "id"], `ID must start with "${prefix}"`);
        }
      });
    }
    if (!topic.id.startsWith(`${topic.sectionId}.`)) {
      issue(["sectionId"], "does not match the topic ID");
    }
    if (!topic.chapterId.startsWith(`${topic.sectionId}.`)) {
      issue(["chapterId"], "is not in the topic's section");
    }
    if (!topic.sectionId.startsWith(`${topic.subjectId}.`)) {
      issue(["subjectId"], "does not match the section ID");
    }

    const exercises = topic.exercises.length;
    if (topic.hasCalculations && (exercises < 5 || exercises > 8)) {
      issue(["exercises"], "calculation topics need 5 to 8 exercises");
    }
    if (!topic.hasCalculations && exercises > 0) {
      issue(["exercises"], "only calculation topics have exercises");
    }

    const questions = active(topic.questions);
    if (questions.length < 10 || questions.length > 15) {
      issue(["questions"], "the quiz bank needs 10 to 15 active questions");
    }
    topic.questions.forEach((q, i) => {
      if (!topic.quizFormat.includes(q.type)) {
        issue(["questions", i, "type"], `"${q.type}" is not in quizFormat`);
      }
    });
  });

// ---------------------------------------------------------------------------
// Ladder quiz banks: content/quizzes/<bank-id>.json (docs/PLAN.md 3.2)
// ---------------------------------------------------------------------------

export const QuizBankSchema = z
  .object({
    id: id(ID_PATTERNS.quizBank, "quiz bank"),
    /** pair = two topics, chapter = a whole chapter, exam = a whole section. */
    kind: z.enum(["pair", "chapter", "exam"]),
    /** The topics this bank covers; their topic banks are sampled too. */
    topicIds: z.array(topicId).min(2),
    /** Dedicated cross-topic questions. */
    questions: z.array(QuestionSchema).min(1),
    review: ReviewSchema,
  })
  .superRefine((bank, ctx) => {
    const kindFromId = bank.id.endsWith(".exam")
      ? "exam"
      : bank.id.endsWith(".chapter")
        ? "chapter"
        : "pair";
    if (bank.kind !== kindFromId) {
      ctx.addIssue({
        code: "custom",
        path: ["kind"],
        message: `a bank with this ID is a "${kindFromId}" bank`,
      });
    }
    bank.questions.forEach((q, i) => {
      if (!q.id.startsWith(`${bank.id}.`)) {
        ctx.addIssue({
          code: "custom",
          path: ["questions", i, "id"],
          message: `ID must start with "${bank.id}."`,
        });
      }
    });
  });

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Syllabus = z.infer<typeof SyllabusSchema>;
export type Subject = z.infer<typeof SubjectSchema>;
export type Section = z.infer<typeof SectionSchema>;
export type Chapter = z.infer<typeof ChapterSchema>;
export type SyllabusTopic = z.infer<typeof SyllabusTopicSchema>;
export type QuestionType = z.infer<typeof QuestionTypeSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type Flashcard = z.infer<typeof FlashcardSchema>;
export type Exercise = z.infer<typeof ExerciseSchema>;
export type Topic = z.infer<typeof TopicSchema>;
export type QuizBank = z.infer<typeof QuizBankSchema>;
export type Review = z.infer<typeof ReviewSchema>;
export type Figure = z.infer<typeof FigureSchema>;
