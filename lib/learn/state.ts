import {
  getSyllabus,
  hasTopicFile,
  listTopics,
  loadTopic,
} from "@/lib/content";
import { getTopicFacts } from "@/lib/supabase/progress";

import { buildSubjectTree, type LearnerState, type SubjectNode } from "./tree";

/**
 * Everything the Learn screens need for the signed-in learner. Ladder
 * quizzes and section exams arrive with the quiz PRs; until then none
 * count as passed.
 */
export async function getLearnerState(): Promise<LearnerState> {
  const written = listTopics()
    .map((entry) => entry.topic.id)
    .filter(hasTopicFile);
  const [facts, topics] = await Promise.all([
    getTopicFacts(),
    Promise.all(written.map((id) => loadTopic(id))),
  ]);
  return {
    facts,
    written: new Set(written),
    calculations: new Set(
      topics.filter((t) => t?.hasCalculations).map((t) => t!.id),
    ),
    ladderPassed: new Set(),
    examsPassed: new Set(),
  };
}

/** Progress trees for every subject, in syllabus order. */
export async function getSubjectTrees(): Promise<SubjectNode[]> {
  const state = await getLearnerState();
  return getSyllabus().subjects.map((subject) =>
    buildSubjectTree(subject, state),
  );
}
