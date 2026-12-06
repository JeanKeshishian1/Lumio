/**
 * Syllabus loader. `content/syllabus.json` is bundled at build time and
 * validated once on first use, so callers get typed, checked data.
 */
import rawSyllabus from "@/content/syllabus.json";

import {
  SyllabusSchema,
  type Chapter,
  type Section,
  type Subject,
  type Syllabus,
  type SyllabusTopic,
} from "./schema";
import type { SubjectId } from "./ids";

/** A syllabus topic together with where it sits in the curriculum. */
export type TopicEntry = {
  topic: SyllabusTopic;
  chapter: Chapter;
  section: Section;
  subject: Subject;
  /** 0-based position within its subject, in PDF order. */
  index: number;
};

type Index = {
  syllabus: Syllabus;
  subjects: Map<string, Subject>;
  sections: Map<string, Section>;
  chapters: Map<string, Chapter>;
  topics: Map<string, TopicEntry>;
  topicsBySubject: Map<string, TopicEntry[]>;
};

let index: Index | undefined;

/** Validates and indexes a syllabus. Exported for tests. */
export function buildIndex(raw: unknown): Index {
  const syllabus = SyllabusSchema.parse(raw);
  const built: Index = {
    syllabus,
    subjects: new Map(),
    sections: new Map(),
    chapters: new Map(),
    topics: new Map(),
    topicsBySubject: new Map(),
  };

  const add = <T>(map: Map<string, T>, id: string, value: T) => {
    if (map.has(id)) throw new Error(`Duplicate syllabus ID "${id}"`);
    map.set(id, value);
  };

  for (const subject of syllabus.subjects) {
    add(built.subjects, subject.id, subject);
    const ordered: TopicEntry[] = [];
    for (const section of subject.sections) {
      add(built.sections, section.id, section);
      for (const chapter of section.chapters) {
        add(built.chapters, chapter.id, chapter);
        for (const topic of chapter.topics) {
          const entry = {
            topic,
            chapter,
            section,
            subject,
            index: ordered.length,
          };
          add(built.topics, topic.id, entry);
          ordered.push(entry);
        }
      }
    }
    built.topicsBySubject.set(subject.id, ordered);
  }
  return built;
}

function getIndex(): Index {
  return (index ??= buildIndex(rawSyllabus));
}

export function getSyllabus(): Syllabus {
  return getIndex().syllabus;
}

export function getSubject(id: string): Subject | undefined {
  return getIndex().subjects.get(id);
}

export function getSection(id: string): Section | undefined {
  return getIndex().sections.get(id);
}

export function getChapter(id: string): Chapter | undefined {
  return getIndex().chapters.get(id);
}

export function getTopicEntry(id: string): TopicEntry | undefined {
  return getIndex().topics.get(id);
}

/** Every topic of a subject (or of both subjects), in PDF order. */
export function listTopics(subjectId?: SubjectId): TopicEntry[] {
  const { syllabus, topicsBySubject } = getIndex();
  const subjects = subjectId ? [subjectId] : syllabus.subjects.map((s) => s.id);
  return subjects.flatMap((id) => topicsBySubject.get(id) ?? []);
}

/** The topic that follows `id` in its subject's PDF order, if any. */
export function nextTopic(id: string): TopicEntry | undefined {
  const entry = getTopicEntry(id);
  if (!entry) return undefined;
  return getIndex().topicsBySubject.get(entry.subject.id)?.[entry.index + 1];
}
