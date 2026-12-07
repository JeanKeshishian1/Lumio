import { ID_PATTERNS } from "./ids";
import { loadQuizBank, loadTopic } from "./files";
import type { Question } from "./schema";

/**
 * Finds one question by its ID (`<topic>.q01` or `<bank>.q01`), or
 * undefined if its file or the question doesn't exist.
 */
export async function findQuestion(id: string): Promise<Question | undefined> {
  const parent = id.replace(/\.q\d{2}$/, "");
  if (parent === id) return undefined;
  const questions = ID_PATTERNS.topic.test(parent)
    ? (await loadTopic(parent))?.questions
    : ID_PATTERNS.quizBank.test(parent)
      ? (await loadQuizBank(parent))?.questions
      : undefined;
  return questions?.find((q) => q.id === id);
}
