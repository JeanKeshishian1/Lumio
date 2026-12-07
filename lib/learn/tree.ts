import {
  chapterFraction,
  isChapterComplete,
  isTopicComplete,
  sectionFraction,
  subjectFraction,
  topicFraction,
  type TopicFacts,
} from "@/lib/domain/progress";
import type { Subject } from "@/lib/content";
import { isSectionExamUnlocked } from "@/lib/domain/exams";
import { chapterLadder, type LadderStep } from "@/lib/domain/ladder";

/** What the Learn screen shows for one topic. */
export type TopicNode = {
  id: string;
  number: number;
  title: string;
  fraction: number;
  complete: boolean;
  /** Its content file exists, so it can be opened. */
  written: boolean;
};

/** A ladder quiz as the Learn tree shows it. */
export type LadderNode = LadderStep & {
  /** Its quiz bank file exists, so it can be taken once unlocked. */
  written: boolean;
};

export type ChapterNode = {
  id: string;
  title: string;
  fraction: number;
  complete: boolean;
  topics: TopicNode[];
  ladder: LadderNode[];
};

export type SectionNode = {
  id: string;
  title: string;
  fraction: number;
  topicCount: number;
  topicsDone: number;
  chapters: ChapterNode[];
  /** The section exam: open once every chapter is complete. */
  exam: { unlocked: boolean; passed: boolean };
};

export type SubjectNode = {
  id: string;
  title: string;
  fraction: number;
  topicCount: number;
  topicsDone: number;
  sections: SectionNode[];
  /** The first written topic, in PDF order, that isn't complete yet. */
  upNext: TopicNode | undefined;
};

/** What the tree needs to know besides the syllabus. */
export type LearnerState = {
  facts: ReadonlyMap<string, TopicFacts>;
  /** Topics that have a content file. */
  written: ReadonlySet<string>;
  /** Written topics flagged hasCalculations (they get an exercises step). */
  calculations: ReadonlySet<string>;
  /** Ladder quizzes passed, as quiz bank IDs (e.g. bio.botany.c01.chapter). */
  ladderPassed: ReadonlySet<string>;
  /** Ladder quiz banks that have a content file. */
  banksWritten: ReadonlySet<string>;
  /** Section exams passed, as section IDs. */
  examsPassed: ReadonlySet<string>;
};

/** Builds a subject's progress tree, ready to render. */
export function buildSubjectTree(
  subject: Subject,
  state: LearnerState,
): SubjectNode {
  const sections = subject.sections.map((section): SectionNode => {
    const chapters = section.chapters.map((chapter): ChapterNode => {
      const topics = chapter.topics.map((topic): TopicNode => {
        const facts = state.facts.get(topic.id);
        const calc = state.calculations.has(topic.id);
        return {
          id: topic.id,
          number: topic.number,
          title: topic.title,
          fraction: topicFraction(facts, calc),
          complete: isTopicComplete(facts, calc),
          written: state.written.has(topic.id),
        };
      });
      const quizPassed = new Set(
        topics
          .filter((t) => state.facts.get(t.id)?.quizPassed)
          .map((t) => t.id),
      );
      const ladderNodes = chapterLadder(
        chapter.id,
        topics.map((t) => t.id),
        quizPassed,
        state.ladderPassed,
      ).map((step) => ({
        ...step,
        written: state.banksWritten.has(step.bankId),
      }));
      const ladder = ladderNodes.map((step) => step.passed);
      return {
        id: chapter.id,
        title: chapter.title,
        fraction: chapterFraction(
          topics.map((t) => t.fraction),
          ladder,
        ),
        complete: isChapterComplete(
          topics.map((t) => t.complete),
          ladder,
        ),
        topics,
        ladder: ladderNodes,
      };
    });
    const all = chapters.flatMap((c) => c.topics);
    return {
      id: section.id,
      title: section.title,
      fraction: sectionFraction(
        chapters.map((c) => ({
          fraction: c.fraction,
          topics: c.topics.length,
        })),
        state.examsPassed.has(section.id),
      ),
      topicCount: all.length,
      topicsDone: all.filter((t) => t.complete).length,
      chapters,
      exam: {
        unlocked: isSectionExamUnlocked(chapters.map((c) => c.complete)),
        passed: state.examsPassed.has(section.id),
      },
    };
  });

  const all = sections.flatMap((s) => s.chapters.flatMap((c) => c.topics));
  return {
    id: subject.id,
    title: subject.title,
    fraction: subjectFraction(
      sections.map((s) => ({ fraction: s.fraction, topics: s.topicCount })),
    ),
    topicCount: all.length,
    topicsDone: all.filter((t) => t.complete).length,
    sections,
    upNext: all.find((t) => t.written && !t.complete),
  };
}
