import {
  getSubject,
  hasTopicFile,
  loadTopic,
  type Question,
  type Subject,
} from "@/lib/content";
import {
  SIMULATOR_HISTORY,
  chapterResults,
  simulatorScope,
  type ChapterResult,
  type ReportChapter,
} from "@/lib/domain/simulator";
import {
  getAttemptWithAnswers,
  getAttempts,
  type AttemptSummary,
} from "@/lib/supabase/quiz";

/** Every chapter of a subject, as the report names them. */
export function reportChapters(subject: Subject): ReportChapter[] {
  return subject.sections.flatMap((section) =>
    section.chapters.map((chapter) => ({
      id: chapter.id,
      title: chapter.title,
      sectionTitle: section.title,
      topicIds: chapter.topics.map((t) => t.id),
    })),
  );
}

/**
 * Every topic question of a subject, grouped by chapter and topic, for
 * drawing a simulator go. Undefined for an unknown subject.
 */
export async function getSimulatorBanks(subjectId: string): Promise<
  | {
      subject: Subject;
      chapters: Question[][][];
      /** Every question, to grade a submitted go against. */
      questions: Question[];
    }
  | undefined
> {
  const subject = getSubject(subjectId);
  if (!subject) return undefined;
  const chapters = await Promise.all(
    subject.sections
      .flatMap((s) => s.chapters)
      .map((chapter) =>
        Promise.all(
          chapter.topics
            .map((t) => t.id)
            .filter(hasTopicFile)
            .map(async (id) => (await loadTopic(id))?.questions ?? []),
        ),
      ),
  );
  return { subject, chapters, questions: chapters.flat(2) };
}

/** The learner's latest simulator goes in a subject, newest first. */
export function getSimulatorHistory(
  subjectId: string,
): Promise<AttemptSummary[]> {
  return getAttempts("mock", simulatorScope(subjectId), SIMULATOR_HISTORY);
}

/** One simulator go with how each chapter went, weakest first. */
export async function getSimulatorReport(
  subject: Subject,
  attemptId: string,
): Promise<(AttemptSummary & { chapters: ChapterResult[] }) | undefined> {
  const attempt = await getAttemptWithAnswers(
    attemptId,
    "mock",
    simulatorScope(subject.id),
  );
  if (!attempt) return undefined;
  return {
    ...attempt,
    chapters: chapterResults(reportChapters(subject), attempt.answers),
  };
}
