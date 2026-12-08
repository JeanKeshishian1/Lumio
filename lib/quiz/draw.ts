import type { Question } from "@/lib/content";

import { isPlayable, type PlayableQuestion } from "./grade";

/** How many questions a topic quiz asks (PLAN 3.1: 6 to 10). */
export const TOPIC_QUIZ_SIZE = 8;

/** Share of correct answers needed to pass a quiz (PLAN 3.1). */
export const PASS_MARK = 0.7;

/** A small seeded random generator (mulberry32), so draws can be tested. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shuffled copy (Fisher-Yates). */
export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Picks a quiz from a bank: active, playable questions only, `size` of
 * them at random, then put back in bank order so the quiz flows the way
 * the bank was written (easier ideas first).
 */
export function drawQuiz(
  bank: readonly Question[],
  size: number,
  random: () => number,
): PlayableQuestion[] {
  const pool = bank.filter((q) => !q.retired).filter(isPlayable);
  const picked = new Set(shuffle(pool, random).slice(0, size));
  return pool.filter((q) => picked.has(q));
}

/** Indexes 0..n-1 in a shuffled order that isn't already the answer. */
export function scrambled(n: number, random: () => number): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  if (n < 2) return order;
  for (let tries = 0; tries < 10; tries += 1) {
    const out = shuffle(order, random);
    if (out.some((v, i) => v !== i)) return out;
  }
  return [...order.slice(1), order[0]];
}

export function score(results: readonly boolean[]): number {
  return results.length === 0
    ? 0
    : results.filter(Boolean).length / results.length;
}

export function isPass(fraction: number): boolean {
  return fraction >= PASS_MARK;
}

/** A question with its shuffled display order (matching and ordering). */
export type DrawnQuestion = { question: PlayableQuestion; order?: number[] };

/**
 * Draws a fresh quiz from a bank with a random seed, ready to show:
 * matching right sides and ordering items come pre-scrambled.
 */
export function drawFreshQuiz(
  bank: readonly Question[],
  size: number,
): DrawnQuestion[] {
  const random = seededRandom(crypto.getRandomValues(new Uint32Array(1))[0]);
  return withOrders(drawQuiz(bank, size, random), random);
}

/**
 * Picks a ladder quiz (PLAN 3.2): up to half of it from the bank's
 * dedicated cross-topic questions, the rest sampled evenly from the
 * covered topics' banks, so it doesn't just repeat the topic quizzes.
 * Topic questions come first, then the cross-topic ones.
 */
export function drawLadderQuiz(
  dedicated: readonly Question[],
  topicBanks: readonly (readonly Question[])[],
  size: number,
  random: () => number,
): PlayableQuestion[] {
  const own = drawQuiz(dedicated, Math.ceil(size / 2), random);
  const pools = topicBanks.map((bank) =>
    shuffle(bank.filter((q) => !q.retired).filter(isPlayable), random),
  );
  const sampled: PlayableQuestion[] = [];
  for (let round = 0; sampled.length < size - own.length; round += 1) {
    const before = sampled.length;
    for (const pool of pools) {
      if (sampled.length < size - own.length && pool[round]) {
        sampled.push(pool[round]);
      }
    }
    if (sampled.length === before) break; // Every topic bank is used up.
  }
  return [...sampled, ...own];
}

/** drawLadderQuiz with a random seed and scrambles, ready to show. */
export function drawFreshLadderQuiz(
  dedicated: readonly Question[],
  topicBanks: readonly (readonly Question[])[],
  size: number,
): DrawnQuestion[] {
  const random = seededRandom(crypto.getRandomValues(new Uint32Array(1))[0]);
  return withOrders(
    drawLadderQuiz(dedicated, topicBanks, size, random),
    random,
  );
}

function withOrders(
  questions: PlayableQuestion[],
  random: () => number,
): DrawnQuestion[] {
  return questions.map((question) => ({
    question,
    order:
      question.type === "matching"
        ? scrambled(question.pairs.length, random)
        : question.type === "ordering"
          ? scrambled(question.items.length, random)
          : undefined,
  }));
}

/**
 * Picks a section or mock exam (PLAN 3.2): first, up to `mistakeShare` of
 * it from questions the learner last got wrong; then up to a quarter from
 * the cross-topic questions (`extra`: exam, chapter and pair banks); the
 * rest round-robin across the topics so every one gets asked. Shuffled,
 * so formats and topics mix.
 */
export function drawExam(
  topicBanks: readonly (readonly Question[])[],
  extra: readonly Question[],
  mistakes: ReadonlySet<string>,
  size: number,
  mistakeShare: number,
  random: () => number,
): PlayableQuestion[] {
  const usable = (bank: readonly Question[]) =>
    bank.filter((q) => !q.retired).filter(isPlayable);
  const topicPools = topicBanks.map((bank) => shuffle(usable(bank), random));
  const extraPool = shuffle(usable(extra), random);
  const picked = new Map<string, PlayableQuestion>();
  const take = (q: PlayableQuestion) => {
    if (picked.size < size && !picked.has(q.id)) picked.set(q.id, q);
  };

  const missed = shuffle(
    [...topicPools.flat(), ...extraPool].filter((q) => mistakes.has(q.id)),
    random,
  );
  missed.slice(0, Math.floor(size * mistakeShare)).forEach(take);
  const extraCap = picked.size + Math.floor(size / 4);
  for (const q of extraPool) if (picked.size < extraCap) take(q);

  const longest = Math.max(0, ...topicPools.map((pool) => pool.length));
  for (let round = 0; round < longest && picked.size < size; round += 1) {
    for (const pool of topicPools) if (pool[round]) take(pool[round]);
  }
  for (const q of extraPool) take(q); // Topics ran out: top up.
  return shuffle([...picked.values()], random);
}

/** drawExam with a random seed and scrambles, ready to show. */
export function drawFreshExam(
  topicBanks: readonly (readonly Question[])[],
  extra: readonly Question[],
  mistakes: ReadonlySet<string>,
  size: number,
  mistakeShare: number,
): DrawnQuestion[] {
  const random = seededRandom(crypto.getRandomValues(new Uint32Array(1))[0]);
  return withOrders(
    drawExam(topicBanks, extra, mistakes, size, mistakeShare, random),
    random,
  );
}

/**
 * Picks an exam simulator go (PLAN 3.12): no weighting to past mistakes,
 * every chapter of the subject in turn (in a random order) giving one
 * question at a time, each from the next of its topics, until the exam is
 * full. So a 60-question go asks about every chapter about twice and
 * spreads over as many topics as it can. Shuffled.
 */
export function drawSimulator(
  chapters: readonly (readonly (readonly Question[])[])[],
  size: number,
  random: () => number,
): PlayableQuestion[] {
  const queues = shuffle(
    chapters.map((topics) => {
      const pools = shuffle(
        topics.map((bank) =>
          shuffle(bank.filter((q) => !q.retired).filter(isPlayable), random),
        ),
        random,
      );
      const queue: PlayableQuestion[] = [];
      const longest = Math.max(0, ...pools.map((pool) => pool.length));
      for (let round = 0; round < longest; round += 1) {
        for (const pool of pools) if (pool[round]) queue.push(pool[round]);
      }
      return queue;
    }),
    random,
  );
  const picked: PlayableQuestion[] = [];
  const longest = Math.max(0, ...queues.map((queue) => queue.length));
  for (let round = 0; round < longest && picked.length < size; round += 1) {
    for (const queue of queues) {
      if (picked.length < size && queue[round]) picked.push(queue[round]);
    }
  }
  return shuffle(picked, random);
}

/** drawSimulator with a random seed and scrambles, ready to show. */
export function drawFreshSimulator(
  chapters: readonly (readonly (readonly Question[])[])[],
  size: number,
): DrawnQuestion[] {
  const random = seededRandom(crypto.getRandomValues(new Uint32Array(1))[0]);
  return withOrders(drawSimulator(chapters, size, random), random);
}
