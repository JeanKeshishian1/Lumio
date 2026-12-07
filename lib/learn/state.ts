import {
  getSyllabus,
  hasQuizBankFile,
  hasTopicFile,
  listTopics,
  loadTopic,
} from "@/lib/content";
import { getTopicFacts } from "@/lib/supabase/progress";
import { getLadderPassed, getSectionExamsPassed } from "@/lib/supabase/quiz";

import { buildSubjectTree, type LearnerState, type SubjectNode } from "./tree";

/** Everything the Learn screens need for the signed-in learner. */
export async function getLearnerState(): Promise<LearnerState> {
  const written = listTopics()
    .map((entry) => entry.topic.id)
    .filter(hasTopicFile);
  const [facts, ladderPassed, examsPassed, topics] = await Promise.all([
    getTopicFacts(),
    getLadderPassed(),
    getSectionExamsPassed(),
    Promise.all(written.map((id) => loadTopic(id))),
  ]);
  const banks = getSyllabus().subjects.flatMap((subject) =>
    subject.sections.flatMap((section) =>
      section.chapters.flatMap((chapter) =>
        ["pair1", "pair2", "chapter"].map((quiz) => `${chapter.id}.${quiz}`),
      ),
    ),
  );
  return {
    facts,
    written: new Set(written),
    calculations: new Set(
      topics.filter((t) => t?.hasCalculations).map((t) => t!.id),
    ),
    ladderPassed,
    banksWritten: new Set(banks.filter(hasQuizBankFile)),
    examsPassed,
  };
}

/** Progress trees for every subject, in syllabus order. */
export async function getSubjectTrees(): Promise<SubjectNode[]> {
  const state = await getLearnerState();
  return getSyllabus().subjects.map((subject) =>
    buildSubjectTree(subject, state),
  );
}
