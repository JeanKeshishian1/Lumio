import {
  ID_PATTERNS,
  getChapter,
  getSection,
  getTopicEntry,
  loadQuizBank,
  loadTopic,
  type Flashcard,
} from "@/lib/content";
import { isDue } from "@/lib/domain/review";
import { isPlayable, type PlayableQuestion } from "@/lib/quiz/grade";
import {
  getReviewItems,
  learnerToday,
  type ReviewItem,
} from "@/lib/supabase/review";

/** Questions a review session asks at most. */
export const REVIEW_SESSION_SIZE = 20;

/** A review question with where it comes from. */
export type ReviewQuestion = {
  question: PlayableQuestion;
  /** Section ID, e.g. bio.botany. */
  sectionId: string;
  /** The topic's title, or the chapter's for a ladder bank question. */
  from: string;
};

/** The topic or quiz bank an item ID belongs to (drops .q01 / .f01). */
function parentOf(itemId: string): string {
  return itemId.replace(/\.[qf]\d{2}$/, "");
}

/** Loads the questions behind review items; unknown or retired ones drop. */
export async function loadReviewQuestions(
  ids: readonly string[],
): Promise<Map<string, ReviewQuestion>> {
  const parents = [...new Set(ids.map(parentOf))];
  const found = new Map<string, ReviewQuestion>();
  await Promise.all(
    parents.map(async (parent) => {
      const sectionId = parent.split(".").slice(0, 2).join(".");
      if (ID_PATTERNS.topic.test(parent)) {
        const topic = getTopicEntry(parent)
          ? await loadTopic(parent)
          : undefined;
        for (const q of topic?.questions ?? []) {
          if (!q.retired && isPlayable(q)) {
            found.set(q.id, { question: q, sectionId, from: topic!.title });
          }
        }
      } else if (ID_PATTERNS.quizBank.test(parent)) {
        const bank = await loadQuizBank(parent);
        const chapter = getChapter(parent.replace(/\.[a-z0-9]+$/, ""));
        const from = chapter
          ? `${chapter.title} quiz`
          : `${getSection(sectionId)?.title ?? sectionId} exam`;
        for (const q of bank?.questions ?? []) {
          if (!q.retired && isPlayable(q)) {
            found.set(q.id, { question: q, sectionId, from });
          }
        }
      }
    }),
  );
  return new Map(
    ids.flatMap((id) => (found.has(id) ? [[id, found.get(id)!]] : [])),
  );
}

/** Loads the flashcards behind review items. */
export async function loadReviewCards(
  ids: readonly string[],
): Promise<Flashcard[]> {
  const parents = [...new Set(ids.map(parentOf))];
  const topics = await Promise.all(
    parents.map((id) => (getTopicEntry(id) ? loadTopic(id) : undefined)),
  );
  const cards = new Map(
    topics.flatMap((t) => t?.flashcards ?? []).map((c) => [c.id, c]),
  );
  return ids.flatMap((id) => (cards.has(id) ? [cards.get(id)!] : []));
}

/** Does an item fall under a filter: a subject (bio) or a section ID? */
export function inScope(itemId: string, scope: string | undefined): boolean {
  return !scope || itemId.startsWith(`${scope}.`);
}

/** Everything the Review screen shows. */
export async function getReviewOverview() {
  const [items, today] = await Promise.all([getReviewItems(), learnerToday()]);
  const questions = items.filter((i) => i.kind === "question");
  const cards = items.filter((i) => i.kind === "flashcard");
  return {
    today,
    dueQuestions: questions.filter((i) => isDue(i, today)).length,
    dueCards: cards.filter((i) => isDue(i, today)).length,
    openMistakes: questions.filter((i) => !i.masteredAt).length,
    mastered: questions.filter((i) => i.masteredAt).length,
    cards: cards.length,
  };
}

/**
 * Questions for a review session: those due today, or from the mistakes
 * notebook every not-yet-mastered one in its filter, oldest due first.
 */
export async function getSessionQuestions(
  fromNotebook: boolean,
  scope: string | undefined,
): Promise<ReviewQuestion[]> {
  const [items, today] = await Promise.all([getReviewItems(), learnerToday()]);
  const picked = items
    .filter((i) => i.kind === "question")
    .filter((i) =>
      fromNotebook
        ? !i.masteredAt && inScope(i.itemId, scope)
        : isDue(i, today),
    )
    .sort((a, b) => (a.dueOn ?? "").localeCompare(b.dueOn ?? ""));
  const loaded = await loadReviewQuestions(picked.map((i) => i.itemId));
  return [...loaded.values()].slice(0, REVIEW_SESSION_SIZE);
}

/** Flashcards due today. */
export async function getDueCards(): Promise<Flashcard[]> {
  const [items, today] = await Promise.all([getReviewItems(), learnerToday()]);
  return loadReviewCards(
    items
      .filter((i) => i.kind === "flashcard" && isDue(i, today))
      .map((i) => i.itemId),
  );
}

/** The mistakes notebook: missed questions, newest first, in a scope. */
export async function getMistakes(
  scope: string | undefined,
): Promise<(ReviewQuestion & { item: ReviewItem })[]> {
  const items = (await getReviewItems())
    .filter((i) => i.kind === "question" && inScope(i.itemId, scope))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const loaded = await loadReviewQuestions(items.map((i) => i.itemId));
  return items.flatMap((item) => {
    const q = loaded.get(item.itemId);
    return q ? [{ ...q, item }] : [];
  });
}
