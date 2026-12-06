/**
 * Small, valid content objects for tests. Each test copies one and breaks the
 * one thing it wants to check.
 */
import type { z } from "zod";

import type { QuestionSchema, QuizBankSchema, TopicSchema } from "../schema";

type TopicInput = z.input<typeof TopicSchema>;
type QuestionInput = z.input<typeof QuestionSchema>;

const option = (text: string) => ({
  text,
  explanation: `Why "${text}" fits or not.`,
});

export function singleQuestion(id: string): QuestionInput {
  return {
    id,
    type: "single",
    prompt: "How many moles are in 44 g of CO2?",
    options: [option("0.5"), option("1"), option("2")],
    answer: 1,
    explanation: "M(CO2) = 44 g/mol, so 44 g is 1 mol.",
    difficulty: 1,
  };
}

export function topicFixture(): TopicInput {
  const id = "chem.general.t01";
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    id,
    subjectId: "chem",
    sectionId: "chem.general",
    chapterId: "chem.general.c01",
    number: 1,
    title: "Matter, the mole and Avogadro's law",
    subtopics: [],
    hasCalculations: true,
    effort: "heavy",
    quizFormat: ["single", "numeric"],
    explanation: {
      sections: [
        { heading: "The mole", body: "A **mole** is 6.022 × 10²³ particles." },
      ],
      keyPoints: ["One", "Two", "Three"],
    },
    flashcards: Array.from({ length: 6 }, (_, i) => ({
      id: `${id}.f${pad(i + 1)}`,
      front: `Front ${i + 1}`,
      back: `Back ${i + 1}`,
    })),
    exercises: Array.from({ length: 5 }, (_, i) => ({
      id: `${id}.e${pad(i + 1)}`,
      prompt: "How many litres does 0.5 mol of gas take up at STP?",
      answer: 11.2,
      unit: "L",
      tolerance: 0.1,
      check: "0.5 * 22.4",
      hints: ["Molar volume at STP is 22.4 L/mol."],
      solution: "V = n × Vm = 0.5 × 22.4 = 11.2 L",
    })),
    questions: [
      ...Array.from({ length: 9 }, (_, i) =>
        singleQuestion(`${id}.q${pad(i + 1)}`),
      ),
      {
        id: `${id}.q10`,
        type: "numeric",
        prompt: "What is the mass of 2 mol of water?",
        answer: 36,
        unit: "g",
        tolerance: 0.5,
        check: "2 * 18",
        explanation: "m = n × M = 2 × 18 = 36 g.",
        difficulty: 2,
      },
    ],
    sources: ["YSMU-Chemistry.pdf, General chemistry 1"],
    review: { status: "draft" },
  };
}

export function quizBankFixture(): z.input<typeof QuizBankSchema> {
  const id = "chem.general.c01.pair1";
  return {
    id,
    kind: "pair",
    topicIds: ["chem.general.t01", "chem.general.t02"],
    questions: [singleQuestion(`${id}.q01`)],
    review: { status: "draft" },
  };
}
