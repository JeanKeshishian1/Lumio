/**
 * Weak-spot practice (docs/PLAN.md 3.12): a short daily quiz built from the
 * learner's open mistakes and the topics they score lowest in. Pure: the
 * caller passes past answers, open mistakes, each topic's questions and a
 * random source seeded with the learner's local date, so the day's set stays
 * the same all day and changes tomorrow.
 */

/** Questions in one weak-spot round. */
export const WEAK_SPOT_SIZE = 10;
/** Share of a round that comes from the mistakes notebook, at most. */
export const MISTAKE_SHARE = 0.6;
/** Answers a topic needs before its score counts. */
export const MIN_TOPIC_ANSWERS = 4;
/** Topics scoring below this share right count as weak. */
export const WEAK_BELOW = 0.8;
/** Weak topics drawn from in one round. */
export const WEAK_TOPICS = 3;

const TOPIC_QUESTION = /^((?:bio|chem)\.[a-z]+\.t\d{2})\.q\d{2}$/;

export type Accuracy = { right: number; total: number };

/** Right and total answers per topic, from topic-quiz question answers. */
export function topicAccuracy(
  answers: readonly { questionId: string; correct: boolean }[],
): Map<string, Accuracy> {
  const map = new Map<string, Accuracy>();
  for (const answer of answers) {
    const topic = TOPIC_QUESTION.exec(answer.questionId)?.[1];
    if (!topic) continue;
    const acc = map.get(topic) ?? { right: 0, total: 0 };
    acc.total += 1;
    if (answer.correct) acc.right += 1;
    map.set(topic, acc);
  }
  return map;
}

/**
 * The weakest topics, lowest score first: only topics with enough answers
 * and a score below WEAK_BELOW. Ties go to the topic with more answers.
 */
export function weakTopics(
  accuracy: ReadonlyMap<string, Accuracy>,
  limit = WEAK_TOPICS,
): { topicId: string; score: number }[] {
  return [...accuracy]
    .filter(([, a]) => a.total >= MIN_TOPIC_ANSWERS)
    .map(([topicId, a]) => ({ topicId, score: a.right / a.total, n: a.total }))
    .filter((t) => t.score < WEAK_BELOW)
    .sort(
      (a, b) =>
        a.score - b.score || b.n - a.n || a.topicId.localeCompare(b.topicId),
    )
    .slice(0, limit)
    .map(({ topicId, score }) => ({ topicId, score }));
}

/**
 * Picks a round's question IDs: open mistakes first (oldest due first, as
 * given) up to MISTAKE_SHARE of the round, then questions from the weak
 * topics in turn, then more mistakes if the topics run dry.
 */
export function pickWeakSpots(input: {
  /** Open (not mastered) mistakes, in the order to prefer them. */
  mistakes: readonly string[];
  /** Each weak topic's playable question IDs, weakest topic first. */
  topicQuestions: readonly (readonly string[])[];
  random: () => number;
  size?: number;
}): string[] {
  const size = input.size ?? WEAK_SPOT_SIZE;
  const picked: string[] = [];
  const seen = new Set<string>();
  const take = (id: string) => {
    if (picked.length >= size || seen.has(id)) return;
    seen.add(id);
    picked.push(id);
  };

  // Capping mistakes leaves room for the weak topics' fresh questions.
  const mistakeCap = Math.ceil(size * MISTAKE_SHARE);
  for (const id of input.mistakes.slice(0, mistakeCap)) take(id);

  const pools = input.topicQuestions.map((ids) =>
    shuffled(
      ids.filter((id) => !seen.has(id)),
      input.random,
    ),
  );
  let added = true;
  while (picked.length < size && added) {
    added = false;
    for (const pool of pools) {
      const id = pool.shift();
      if (id !== undefined) {
        const before = picked.length;
        take(id);
        if (picked.length > before) added = true;
      }
    }
  }

  for (const id of input.mistakes) take(id);
  return shuffled(picked, input.random);
}

/** A number from a local date (YYYY-MM-DD), to seed the day's round. */
export function daySeed(localDate: string): number {
  let h = 2166136261;
  for (const c of `weak:${localDate}`) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
