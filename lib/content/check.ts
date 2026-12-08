/**
 * The rules behind `npm run content:check` (docs/PLAN.md 6, step 3), as a pure
 * function so they can be unit-tested. `scripts/content-check.ts` reads the
 * files and the registry and prints the result.
 *
 * The Zod schemas check each file on its own. This adds the rules that need
 * more than one file: the syllabus's numbering and chapter split, topic files
 * agreeing with the syllabus, IDs unique across files, numeric answers that
 * recompute from their `check`, figures that exist, ladder bank scope and
 * size, and the registry listing exactly the files on disk.
 */
import type { z } from "zod";

import { evaluate, withinTolerance } from "./arithmetic";
import { chapterSizes } from "./chapters";
import {
  QuizBankSchema,
  SyllabusSchema,
  TopicSchema,
  type Question,
  type QuizBank,
  type Syllabus,
  type SyllabusTopic,
  type Topic,
} from "./schema";
import { findLabel, svgTexts } from "./figure-labels";
import { MAX_FIGURES_PER_TOPIC, lintFigureSvg } from "./svg";

/** A JSON file under content/, with its path relative to content/. */
export type ContentFile = { path: string; data: unknown };

/** What a registry entry resolved to: the loaded file's id, or why it failed. */
export type RegistryEntry = { key: string; id?: string; error?: string };

export type CheckInput = {
  syllabus: unknown;
  /** Every JSON file under content/ except syllabus.json. */
  files: ContentFile[];
  registry: { topics: RegistryEntry[]; quizBanks: RegistryEntry[] };
  /** Files under content/figures/: file name to its SVG source. */
  figures: Record<string, string>;
  /** Fail when a syllabus topic has no file yet (for the end of the rollout). */
  requireAllTopics?: boolean;
};

export type CheckResult = {
  errors: string[];
  warnings: string[];
  summary: {
    topics: number;
    topicFiles: number;
    reviewed: number;
    quizBanks: number;
  };
};

/** Explanation length per topic, in words (docs/PLAN.md 3.1). */
export const EXPLANATION_WORDS = { min: 300, max: 900 } as const;

/** Minimum dedicated cross-topic questions per ladder bank (docs/PLAN.md 3.2). */
export const MIN_BANK_QUESTIONS = { pair: 4, chapter: 6, exam: 10 } as const;

const SUBJECT_FOLDERS: Record<string, string> = {
  bio: "biology",
  chem: "chemistry",
};

const pad = (n: number) => String(n).padStart(2, "0");

function zodErrors(file: string, error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const where = issue.path.length ? ` ${issue.path.join(".")}` : "";
    return `${file}:${where} ${issue.message}`;
  });
}

function countWords(markdown: string): number {
  return markdown.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word))
    .length;
}

export function checkContent(input: CheckInput): CheckResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const result = (
    topicFiles = 0,
    reviewed = 0,
    quizBanks = 0,
    topics = 0,
  ): CheckResult => ({
    errors,
    warnings,
    summary: { topics, topicFiles, reviewed, quizBanks },
  });

  const parsedSyllabus = SyllabusSchema.safeParse(input.syllabus);
  if (!parsedSyllabus.success) {
    errors.push(...zodErrors("syllabus.json", parsedSyllabus.error));
    return result();
  }
  const syllabus = parsedSyllabus.data;
  const index = checkSyllabus(syllabus, errors);

  const figures = new Map(Object.entries(input.figures));
  for (const [name, svg] of Object.entries(input.figures)) {
    if (!name.endsWith(".svg")) {
      errors.push(`figures/${name}: figures are .svg files`);
      continue;
    }
    for (const problem of lintFigureSvg(svg)) {
      errors.push(`figures/${name}: ${problem}`);
    }
  }
  const seenIds = new Map<string, string>();
  const claimId = (id: string, file: string) => {
    const owner = seenIds.get(id);
    if (owner) errors.push(`${file}: ID "${id}" is already used in ${owner}`);
    else seenIds.set(id, file);
  };

  const topicsById = new Map<string, Topic>();
  const banksById = new Map<string, QuizBank>();
  const fileIds = { topics: new Set<string>(), quizBanks: new Set<string>() };

  for (const file of [...input.files].sort((a, b) =>
    a.path.localeCompare(b.path),
  )) {
    if (file.path.startsWith("quizzes/")) {
      const parsed = QuizBankSchema.safeParse(file.data);
      if (!parsed.success) {
        errors.push(...zodErrors(file.path, parsed.error));
        continue;
      }
      const bank = parsed.data;
      fileIds.quizBanks.add(bank.id);
      if (file.path !== `quizzes/${bank.id}.json`) {
        errors.push(`${file.path}: should be at quizzes/${bank.id}.json`);
      }
      claimId(bank.id, file.path);
      bank.questions.forEach((q) => claimId(q.id, file.path));
      checkQuestions(bank.questions, file.path, figures, errors);
      checkBankScope(bank, index, file.path, errors);
      banksById.set(bank.id, bank);
      continue;
    }

    const folder = file.path.split("/")[0];
    if (!Object.values(SUBJECT_FOLDERS).includes(folder)) {
      errors.push(
        `${file.path}: unexpected file; content JSON lives in biology/, chemistry/ or quizzes/`,
      );
      continue;
    }

    const parsed = TopicSchema.safeParse(file.data);
    if (!parsed.success) {
      errors.push(...zodErrors(file.path, parsed.error));
      continue;
    }
    const topic = parsed.data;
    fileIds.topics.add(topic.id);
    const slug = topic.sectionId.split(".")[1];
    const expected = `${SUBJECT_FOLDERS[topic.subjectId]}/${slug}/${topic.id}.json`;
    if (file.path !== expected)
      errors.push(`${file.path}: should be at ${expected}`);

    claimId(topic.id, file.path);
    for (const item of [
      ...topic.flashcards,
      ...topic.exercises,
      ...topic.questions,
    ]) {
      claimId(item.id, file.path);
    }
    checkTopicAgainstSyllabus(topic, index, file.path, errors);
    checkTopicBody(topic, file.path, figures, errors, warnings);
    topicsById.set(topic.id, topic);
  }

  for (const bank of banksById.values()) {
    const missing = bank.topicIds.filter((id) => !topicsById.has(id));
    if (missing.length) {
      warnings.push(
        `quizzes/${bank.id}.json: topics without a file yet: ${missing.join(", ")}`,
      );
    }
  }

  const used = new Set<string>();
  for (const topic of topicsById.values()) {
    topic.explanation.sections.forEach(
      (s) => s.figure && used.add(s.figure.file),
    );
  }
  for (const q of [...topicsById.values(), ...banksById.values()].flatMap(
    (item) => item.questions,
  )) {
    if (q.type === "diagram_label") used.add(q.figure);
  }
  for (const name of figures.keys()) {
    if (!used.has(name)) warnings.push(`figures/${name}: not used by any file`);
  }

  checkRegistry("topic", input.registry.topics, fileIds.topics, errors);
  checkRegistry(
    "quiz bank",
    input.registry.quizBanks,
    fileIds.quizBanks,
    errors,
  );

  const missingTopics = [...index.topics.keys()].filter(
    (id) => !topicsById.has(id),
  );
  if (input.requireAllTopics) {
    missingTopics.forEach((id) =>
      errors.push(`syllabus.json: topic ${id} has no content file`),
    );
  }

  const reviewed = [...topicsById.values()].filter(
    (t) => t.review.status === "reviewed",
  ).length;
  return result(topicsById.size, reviewed, banksById.size, index.topics.size);
}

// ---------------------------------------------------------------------------

type SyllabusIndex = {
  topics: Map<
    string,
    { chapterId: string; sectionId: string; topic: SyllabusTopic }
  >;
  chapters: Map<string, string[]>;
  sections: Map<string, string[]>;
};

function checkSyllabus(syllabus: Syllabus, errors: string[]): SyllabusIndex {
  const index: SyllabusIndex = {
    topics: new Map(),
    chapters: new Map(),
    sections: new Map(),
  };
  const ids = new Set<string>();
  const unique = (id: string) => {
    if (ids.has(id)) errors.push(`syllabus.json: duplicate ID "${id}"`);
    ids.add(id);
  };

  for (const subject of syllabus.subjects) {
    unique(subject.id);
    let lastNumber = 0;
    for (const section of subject.sections) {
      unique(section.id);
      if (!section.id.startsWith(`${subject.id}.`)) {
        errors.push(
          `syllabus.json: section ${section.id} is not in subject ${subject.id}`,
        );
      }
      const sectionTopics: string[] = [];
      section.chapters.forEach((chapter, c) => {
        unique(chapter.id);
        if (chapter.id !== `${section.id}.c${pad(c + 1)}`) {
          errors.push(
            `syllabus.json: chapter ${chapter.id} should be ${section.id}.c${pad(c + 1)}`,
          );
        }
        const chapterTopics: string[] = [];
        for (const topic of chapter.topics) {
          unique(topic.id);
          if (topic.id !== `${section.id}.t${pad(topic.number)}`) {
            errors.push(
              `syllabus.json: topic ${topic.id} should be ${section.id}.t${pad(topic.number)}`,
            );
          }
          // PDF numbering restarts at 1 per section (Biology) or runs on (Chemistry).
          const first = sectionTopics.length === 0;
          const ok = first
            ? topic.number === 1 || topic.number === lastNumber + 1
            : topic.number === lastNumber + 1;
          if (!ok)
            errors.push(
              `syllabus.json: topic ${topic.id} breaks the PDF numbering`,
            );
          lastNumber = topic.number;
          chapterTopics.push(topic.id);
          sectionTopics.push(topic.id);
          index.topics.set(topic.id, {
            chapterId: chapter.id,
            sectionId: section.id,
            topic,
          });
        }
        index.chapters.set(chapter.id, chapterTopics);
      });
      index.sections.set(section.id, sectionTopics);

      const sizes = section.chapters.map((c) => c.topics.length);
      const expected = chapterSizes(sectionTopics.length);
      if (sizes.join() !== expected.join()) {
        errors.push(
          `syllabus.json: ${section.id} chapters have ${sizes.join("/")} topics, the chapter rule gives ${expected.join("/")}`,
        );
      }
    }
  }
  return index;
}

function checkTopicAgainstSyllabus(
  topic: Topic,
  index: SyllabusIndex,
  file: string,
  errors: string[],
) {
  const entry = index.topics.get(topic.id);
  if (!entry) {
    errors.push(`${file}: ${topic.id} is not in the syllabus`);
    return;
  }
  const mismatch = (field: string) =>
    errors.push(`${file}: ${field} does not match syllabus.json`);
  if (topic.chapterId !== entry.chapterId) mismatch("chapterId");
  if (topic.number !== entry.topic.number) mismatch("number");
  if (topic.title !== entry.topic.title) mismatch("title");
  if (topic.subtopics.join("\n") !== entry.topic.subtopics.join("\n"))
    mismatch("subtopics");
}

function checkTopicBody(
  topic: Topic,
  file: string,
  figures: ReadonlyMap<string, string>,
  errors: string[],
  warnings: string[],
) {
  const words = countWords(
    topic.explanation.sections.map((s) => s.body).join(" "),
  );
  if (words < EXPLANATION_WORDS.min || words > EXPLANATION_WORDS.max) {
    errors.push(
      `${file}: explanation has ${words} words, expected ${EXPLANATION_WORDS.min} to ${EXPLANATION_WORDS.max}`,
    );
  }
  let figureCount = 0;
  topic.explanation.sections.forEach((section, i) => {
    if (!section.figure) return;
    figureCount++;
    const svg = figures.get(section.figure.file);
    if (svg === undefined) {
      errors.push(
        `${file}: explanation.sections.${i}.figure "${section.figure.file}" is not in content/figures/`,
      );
      return;
    }
    // Tap-to-name labels must be the drawing's own words (PLAN 3.12).
    const texts = svgTexts(svg);
    for (const label of section.figure.labels ?? []) {
      if (!findLabel(texts, label)) {
        errors.push(
          `${file}: explanation.sections.${i}.figure label "${label}" is not a label in ${section.figure.file}`,
        );
      }
    }
  });
  if (figureCount > MAX_FIGURES_PER_TOPIC) {
    errors.push(
      `${file}: has ${figureCount} figures, at most ${MAX_FIGURES_PER_TOPIC} (keep pictures to where they help most)`,
    );
  }
  topic.exercises.forEach((exercise) => {
    checkNumeric(exercise, `${file}: ${exercise.id}`, errors);
  });
  checkQuestions(topic.questions, file, figures, errors);

  const unused = topic.quizFormat.filter(
    (type) => !topic.questions.some((q) => q.type === type),
  );
  if (unused.length)
    warnings.push(
      `${file}: quizFormat lists unused types: ${unused.join(", ")}`,
    );
}

function checkQuestions(
  questions: Question[],
  file: string,
  figures: ReadonlyMap<string, string>,
  errors: string[],
) {
  for (const q of questions) {
    if (q.type === "numeric") checkNumeric(q, `${file}: ${q.id}`, errors);
    if (q.type === "multi_step") {
      q.steps.forEach((step, i) =>
        checkNumeric(step, `${file}: ${q.id} step ${i + 1}`, errors),
      );
    }
    if (q.type === "diagram_label" && !figures.has(q.figure)) {
      errors.push(
        `${file}: ${q.id} figure "${q.figure}" is not in content/figures/`,
      );
    }
  }
}

function checkNumeric(
  item: { answer: number; tolerance: number; check: string },
  where: string,
  errors: string[],
) {
  let value: number;
  try {
    value = evaluate(item.check);
  } catch (error) {
    errors.push(
      `${where}: check can't be computed (${(error as Error).message})`,
    );
    return;
  }
  if (!withinTolerance(value, item.answer, item.tolerance)) {
    errors.push(
      `${where}: check "${item.check}" gives ${value}, but answer is ${item.answer} ± ${item.tolerance}`,
    );
  }
}

function checkBankScope(
  bank: QuizBank,
  index: SyllabusIndex,
  file: string,
  errors: string[],
) {
  const parts = bank.id.split(".");
  const sectionId = parts.slice(0, 2).join(".");
  const chapterId = parts.slice(0, 3).join(".");
  const unknown = bank.topicIds.filter((id) => !index.topics.has(id));
  if (unknown.length) {
    errors.push(`${file}: unknown topics ${unknown.join(", ")}`);
    return;
  }
  if (new Set(bank.topicIds).size !== bank.topicIds.length) {
    errors.push(`${file}: topicIds lists a topic twice`);
  }

  const scope =
    bank.kind === "exam"
      ? index.sections.get(sectionId)
      : index.chapters.get(chapterId);
  if (!scope) {
    errors.push(
      `${file}: ${bank.kind === "exam" ? sectionId : chapterId} is not in the syllabus`,
    );
    return;
  }
  const sameSet = (ids: string[]) =>
    ids.length === bank.topicIds.length &&
    ids.every((id) => bank.topicIds.includes(id));

  if (bank.kind === "pair") {
    const positions = bank.topicIds
      .map((id) => scope.indexOf(id))
      .sort((a, b) => a - b);
    const adjacent =
      positions.length === 2 &&
      positions[0] >= 0 &&
      positions[1] === positions[0] + 1;
    if (!adjacent)
      errors.push(
        `${file}: a pair bank covers 2 consecutive topics of ${chapterId}`,
      );
  } else if (!sameSet(scope)) {
    const where =
      bank.kind === "exam" ? `section ${sectionId}` : `chapter ${chapterId}`;
    errors.push(`${file}: topicIds should be every topic of ${where}`);
  }

  const active = bank.questions.filter((q) => !q.retired).length;
  const min = MIN_BANK_QUESTIONS[bank.kind];
  if (active < min) {
    errors.push(
      `${file}: ${bank.kind} banks need at least ${min} active questions, found ${active}`,
    );
  }
}

function checkRegistry(
  what: string,
  entries: RegistryEntry[],
  fileIds: Set<string>,
  errors: string[],
) {
  const registered = new Set<string>();
  for (const entry of entries) {
    registered.add(entry.key);
    if (entry.error)
      errors.push(
        `lib/content/registry.ts: ${what} "${entry.key}" failed to load (${entry.error})`,
      );
    else if (entry.id !== entry.key) {
      errors.push(
        `lib/content/registry.ts: ${what} "${entry.key}" imports the file for "${entry.id}"`,
      );
    }
  }
  for (const id of fileIds) {
    if (!registered.has(id))
      errors.push(
        `lib/content/registry.ts: ${what} "${id}" has a file but isn't registered`,
      );
  }
  for (const key of registered) {
    if (!fileIds.has(key))
      errors.push(
        `lib/content/registry.ts: ${what} "${key}" is registered but has no valid file`,
      );
  }
}
