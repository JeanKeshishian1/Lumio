/**
 * Loaders for topic files and ladder quiz banks. Each file is imported on
 * first use, validated against its schema and cached.
 */
import { quizBankFiles, topicFiles } from "./registry";
import {
  QuizBankSchema,
  TopicSchema,
  type QuizBank,
  type Topic,
} from "./schema";

type Loader = () => Promise<{ default: unknown }>;

function cachedLoader<T>(
  files: Record<string, Loader>,
  parse: (raw: unknown) => T & { id: string },
) {
  const cache = new Map<string, Promise<T | undefined>>();

  return (id: string): Promise<T | undefined> => {
    let pending = cache.get(id);
    if (!pending) {
      const load = Object.hasOwn(files, id) ? files[id] : undefined;
      pending = load
        ? load().then(({ default: raw }) => {
            const parsed = parse(raw);
            if (parsed.id !== id) {
              throw new Error(`Content file for "${id}" has id "${parsed.id}"`);
            }
            return parsed;
          })
        : Promise.resolve(undefined);
      // Don't keep a failed load around, so a fixed file loads next time.
      pending.catch(() => cache.delete(id));
      cache.set(id, pending);
    }
    return pending;
  };
}

/** Creates the loaders over a given set of files. Exported for tests. */
export function createLoaders(files: {
  topics: Record<string, Loader>;
  quizBanks: Record<string, Loader>;
}) {
  return {
    loadTopic: cachedLoader<Topic>(files.topics, (raw) =>
      TopicSchema.parse(raw),
    ),
    loadQuizBank: cachedLoader<QuizBank>(files.quizBanks, (raw) =>
      QuizBankSchema.parse(raw),
    ),
  };
}

const loaders = createLoaders({ topics: topicFiles, quizBanks: quizBankFiles });

/** A topic's full content, or undefined if it isn't written yet. */
export const loadTopic = loaders.loadTopic;

/** A ladder quiz bank (pair, chapter or section exam), if it exists. */
export const loadQuizBank = loaders.loadQuizBank;

/** Whether a topic's content file exists yet. */
export function hasTopicFile(id: string): boolean {
  return Object.hasOwn(topicFiles, id);
}

/** Whether a ladder quiz bank's file exists yet. */
export function hasQuizBankFile(id: string): boolean {
  return Object.hasOwn(quizBankFiles, id);
}
