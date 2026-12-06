/**
 * Content ID formats (docs/PLAN.md 2). IDs are forever: once merged they never
 * change, because the learner's progress and review items point at them.
 *
 *   subject   bio
 *   section   bio.zoology
 *   chapter   bio.zoology.c04
 *   topic     bio.zoology.t07
 *   question  bio.zoology.t07.q04   (or <quiz-bank-id>.q04 in a ladder bank)
 *   flashcard bio.zoology.t07.f03
 *   exercise  chem.general.t06.e02
 *   quiz bank bio.zoology.c04.pair1 | bio.zoology.c04.chapter | bio.zoology.exam
 */

export const SUBJECT_IDS = ["bio", "chem"] as const;
export type SubjectId = (typeof SUBJECT_IDS)[number];

const SECTION = String.raw`(?:bio|chem)\.[a-z]+`;
const TOPIC = String.raw`${SECTION}\.t\d{2}`;
const CHAPTER = String.raw`${SECTION}\.c\d{2}`;
const QUIZ_BANK = String.raw`(?:${CHAPTER}\.(?:pair\d|chapter)|${SECTION}\.exam)`;

const exact = (source: string) => new RegExp(`^${source}$`);

export const ID_PATTERNS = {
  section: exact(SECTION),
  chapter: exact(CHAPTER),
  topic: exact(TOPIC),
  quizBank: exact(QUIZ_BANK),
  question: exact(String.raw`(?:${TOPIC}|${QUIZ_BANK})\.q\d{2}`),
  flashcard: exact(String.raw`${TOPIC}\.f\d{2}`),
  exercise: exact(String.raw`${TOPIC}\.e\d{2}`),
} as const;

/** The section ID a topic, chapter or quiz bank ID belongs to. */
export function sectionIdOf(id: string): string {
  return id.split(".").slice(0, 2).join(".");
}

/** The subject ID any content ID belongs to. */
export function subjectIdOf(id: string): SubjectId {
  const subject = id.split(".")[0];
  if (!SUBJECT_IDS.includes(subject as SubjectId)) {
    throw new Error(`Unknown subject in content ID "${id}"`);
  }
  return subject as SubjectId;
}
