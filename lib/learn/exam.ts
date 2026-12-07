import {
  getSection,
  getSubject,
  hasQuizBankFile,
  hasTopicFile,
  loadQuizBank,
  loadTopic,
  type Chapter,
  type Question,
  type Section,
  type Subject,
  type Topic,
} from "@/lib/content";
import { isMockExamOpen } from "@/lib/domain/exams";
import { getLastWrong } from "@/lib/supabase/quiz";

import { getLearnerState } from "./state";
import { buildSubjectTree } from "./tree";

/** What an exam page needs: who it covers and what it can ask. */
export type ExamContent = {
  topics: Topic[];
  /** Cross-topic questions from exam, chapter and pair banks. */
  extra: Question[];
  /** Questions the learner last answered wrong. */
  mistakes: Set<string>;
};

async function loadTopics(ids: readonly string[]): Promise<Topic[]> {
  const topics = await Promise.all(
    ids.filter(hasTopicFile).map((id) => loadTopic(id)),
  );
  return topics.filter((t) => t !== undefined);
}

async function loadBanks(ids: readonly string[]): Promise<Question[]> {
  const banks = await Promise.all(
    ids.filter(hasQuizBankFile).map((id) => loadQuizBank(id)),
  );
  return banks.flatMap((bank) => bank?.questions ?? []);
}

function ladderBankIds(chapter: Chapter): string[] {
  return ["pair1", "pair2", "chapter"].map((quiz) => `${chapter.id}.${quiz}`);
}

/**
 * A section exam (PLAN 3.2) for the signed-in learner: whether it's open,
 * and the section's questions to draw from. Undefined for an unknown
 * section.
 */
export async function getSectionExam(sectionId: string): Promise<
  | (ExamContent & {
      section: Section;
      subject: Subject;
      unlocked: boolean;
      passed: boolean;
    })
  | undefined
> {
  const section = getSection(sectionId);
  const subject = section && getSubject(section.id.split(".")[0]);
  if (!section || !subject) return undefined;

  const [state, mistakes] = await Promise.all([
    getLearnerState(),
    getLastWrong(),
  ]);
  const node = buildSubjectTree(subject, state).sections.find(
    (s) => s.id === section.id,
  );
  const [topics, extra] = await Promise.all([
    loadTopics(section.chapters.flatMap((c) => c.topics.map((t) => t.id))),
    loadBanks([
      `${section.id}.exam`,
      ...section.chapters.flatMap(ladderBankIds),
    ]),
  ]);
  return {
    section,
    subject,
    unlocked: node?.exam.unlocked ?? false,
    passed: node?.exam.passed ?? false,
    topics,
    extra,
    mistakes,
  };
}

/**
 * A mock exam over a subject (PLAN 3.2). It asks only about topics whose
 * quiz the learner has passed, so early on it covers what's been studied
 * and by the final review weeks the whole subject.
 */
export async function getMockExam(subjectId: string): Promise<
  | (ExamContent & {
      subject: Subject;
      open: boolean;
      /** Topics covered, and topics in the subject. */
      covered: number;
      total: number;
    })
  | undefined
> {
  const subject = getSubject(subjectId);
  if (!subject) return undefined;

  const [state, mistakes] = await Promise.all([
    getLearnerState(),
    getLastWrong(),
  ]);
  const chapters = subject.sections.flatMap((s) => s.chapters);
  const topicIds = chapters.flatMap((c) => c.topics.map((t) => t.id));
  const passed = topicIds.filter((id) => state.facts.get(id)?.quizPassed);
  const [topics, extra] = await Promise.all([
    loadTopics(passed),
    loadBanks([
      ...subject.sections
        .filter((s) => state.examsPassed.has(s.id))
        .map((s) => `${s.id}.exam`),
      ...chapters
        .flatMap(ladderBankIds)
        .filter((id) => state.ladderPassed.has(id)),
    ]),
  ]);
  return {
    subject,
    open: isMockExamOpen(topics.length),
    covered: topics.length,
    total: topicIds.length,
    topics,
    extra,
    mistakes,
  };
}
