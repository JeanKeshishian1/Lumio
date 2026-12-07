import { describe, expect, it } from "vitest";

import rawSyllabus from "@/content/syllabus.json";

import { checkContent, type CheckInput } from "./check";
import {
  quizBankFixture,
  singleQuestion,
  topicFixture,
} from "./testing/fixtures";

const TOPIC_PATH = "chemistry/general/chem.general.t01.json";
const BANK_PATH = "quizzes/chem.general.c01.pair1.json";

/** A topic file that passes every check (the fixture plus a long enough explanation). */
function validTopic() {
  const topic = topicFixture();
  topic.explanation.sections[0].body += " The mole counts particles.".repeat(
    80,
  );
  return topic;
}

function validBank() {
  const bank = quizBankFixture();
  bank.questions = [1, 2, 3, 4].map((n) => singleQuestion(`${bank.id}.q0${n}`));
  return bank;
}

const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle class="rose" cx="5" cy="5" r="4"/></svg>';

function input(overrides: Partial<CheckInput> = {}): CheckInput {
  return {
    syllabus: rawSyllabus,
    files: [
      { path: TOPIC_PATH, data: validTopic() },
      { path: BANK_PATH, data: validBank() },
    ],
    registry: {
      topics: [{ key: "chem.general.t01", id: "chem.general.t01" }],
      quizBanks: [
        { key: "chem.general.c01.pair1", id: "chem.general.c01.pair1" },
      ],
    },
    figures: {},
    ...overrides,
  };
}

const run = (overrides?: Partial<CheckInput>) => checkContent(input(overrides));

describe("checkContent", () => {
  it("passes valid content and summarises coverage", () => {
    const result = run();
    expect(result.errors).toEqual([]);
    expect(result.summary).toEqual({
      topics: 129,
      topicFiles: 1,
      reviewed: 0,
      quizBanks: 1,
    });
    expect(result.warnings).toEqual([
      "quizzes/chem.general.c01.pair1.json: topics without a file yet: chem.general.t02",
    ]);
  });

  it("passes the committed syllabus with no content files", () => {
    const result = run({ files: [], registry: { topics: [], quizBanks: [] } });
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("can require a file for every syllabus topic", () => {
    const { errors } = run({ requireAllTopics: true });
    expect(errors).toHaveLength(128);
    expect(errors[0]).toBe(
      "syllabus.json: topic bio.botany.t01 has no content file",
    );
  });

  describe("syllabus", () => {
    it("reports schema errors and stops", () => {
      const { errors } = run({ syllabus: { version: 2, subjects: [] } });
      expect(errors[0]).toMatch(/^syllabus\.json: version/);
    });

    it("catches IDs and numbers that don't follow the PDF", () => {
      const syllabus = structuredClone(rawSyllabus);
      syllabus.subjects[0].sections[1].chapters[0].topics[1].number = 5;
      expect(run({ syllabus }).errors).toEqual([
        "syllabus.json: topic bio.zoology.t02 should be bio.zoology.t05",
        "syllabus.json: topic bio.zoology.t02 breaks the PDF numbering",
        "syllabus.json: topic bio.zoology.t03 breaks the PDF numbering",
      ]);
    });

    it("catches a chapter split that breaks the rule", () => {
      const syllabus = structuredClone(rawSyllabus);
      const zoology = syllabus.subjects[0].sections[1];
      const moved = zoology.chapters[0].topics.pop()!;
      zoology.chapters[1].topics.unshift(moved);
      expect(run({ syllabus }).errors).toEqual([
        "syllabus.json: bio.zoology chapters have 2/4/3/4 topics, the chapter rule gives 3/3/3/4",
      ]);
    });
  });

  describe("topic files", () => {
    const withTopic = (
      change: (t: ReturnType<typeof validTopic>) => void,
      path = TOPIC_PATH,
    ) => {
      const topic = validTopic();
      change(topic);
      return run({
        files: [
          { path, data: topic },
          { path: BANK_PATH, data: validBank() },
        ],
      }).errors;
    };

    it("must sit at the path its ID gives", () => {
      expect(
        withTopic(() => {}, "chemistry/organic/chem.general.t01.json"),
      ).toEqual([
        "chemistry/organic/chem.general.t01.json: should be at chemistry/general/chem.general.t01.json",
      ]);
    });

    it("must agree with the syllabus", () => {
      expect(withTopic((t) => (t.title = "Moles"))).toEqual([
        `${TOPIC_PATH}: title does not match syllabus.json`,
      ]);
      expect(withTopic((t) => (t.chapterId = "chem.general.c02"))).toEqual([
        `${TOPIC_PATH}: chapterId does not match syllabus.json`,
      ]);
    });

    it("reports schema errors with their path", () => {
      expect(withTopic((t) => (t.effort = "huge" as "heavy"))[0]).toMatch(
        new RegExp(`^${TOPIC_PATH}: effort `),
      );
    });

    it("needs an explanation of 300 to 900 words", () => {
      expect(
        withTopic((t) => (t.explanation.sections[0].body = "Too short.")),
      ).toEqual([
        `${TOPIC_PATH}: explanation has 2 words, expected 300 to 900`,
      ]);
    });

    it("recomputes numeric answers from their check", () => {
      const errors = withTopic((t) => {
        t.exercises[0].answer = 12.2;
        t.exercises[1].check = "0.5 * x";
      });
      expect(errors).toEqual([
        `${TOPIC_PATH}: chem.general.t01.e01: check "0.5 * 22.4" gives 11.2, but answer is 12.2 ± 0.1`,
        `${TOPIC_PATH}: chem.general.t01.e02: check can't be computed (Unknown function "x" in "0.5 * x")`,
      ]);
    });

    const figure = (file: string) => ({ file, alt: "A mole of particles." });

    it("needs figures to exist", () => {
      expect(
        withTopic(
          (t) => (t.explanation.sections[0].figure = figure("mole.svg")),
        ),
      ).toEqual([
        `${TOPIC_PATH}: explanation.sections.0.figure "mole.svg" is not in content/figures/`,
      ]);
    });

    it("keeps figures to a few per topic", () => {
      const topic = validTopic();
      const [section] = topic.explanation.sections;
      topic.explanation.sections = [1, 2, 3, 4].map((n) => ({
        ...section,
        heading: `Part ${n}`,
        body: n === 1 ? section.body : "A short extra part.",
        figure: figure("mole.svg"),
      }));
      const count = 4;
      const result = run({
        files: [
          { path: TOPIC_PATH, data: topic },
          { path: BANK_PATH, data: validBank() },
        ],
        figures: { "mole.svg": SVG },
      });
      expect(result.errors).toEqual([
        `${TOPIC_PATH}: has ${count} figures, at most 3 (keep pictures to where they help most)`,
      ]);
    });

    it("lints figure files and warns about unused ones", () => {
      const result = run({
        figures: {
          "a.svg": SVG,
          "b.svg": '<svg viewBox="0 0 1 1" fill="red"/>',
        },
      });
      expect(result.errors).toEqual([
        'figures/b.svg: must not set its own colors; use classes (fill="none" is fine)',
      ]);
      expect(result.warnings).toEqual(
        expect.arrayContaining([
          "figures/a.svg: not used by any file",
          "figures/b.svg: not used by any file",
        ]),
      );
    });

    it("rejects IDs used twice", () => {
      expect(withTopic((t) => (t.questions[1].id = t.questions[0].id))).toEqual(
        [
          `${TOPIC_PATH}: ID "chem.general.t01.q01" is already used in ${TOPIC_PATH}`,
        ],
      );
    });

    it("rejects JSON outside the content folders", () => {
      const { errors } = run({
        files: [{ path: "misc/notes.json", data: {} }],
        registry: { topics: [], quizBanks: [] },
      });
      expect(errors).toEqual([
        "misc/notes.json: unexpected file; content JSON lives in biology/, chemistry/ or quizzes/",
      ]);
    });
  });

  describe("quiz banks", () => {
    const withBank = (change: (b: ReturnType<typeof validBank>) => void) => {
      const bank = validBank();
      change(bank);
      return run({
        files: [
          { path: TOPIC_PATH, data: validTopic() },
          { path: BANK_PATH, data: bank },
        ],
      }).errors;
    };

    it("pair banks cover two consecutive topics of their chapter", () => {
      expect(
        withBank(
          (b) => (b.topicIds = ["chem.general.t01", "chem.general.t03"]),
        ),
      ).toEqual([
        `${BANK_PATH}: a pair bank covers 2 consecutive topics of chem.general.c01`,
      ]);
      expect(
        withBank(
          (b) => (b.topicIds = ["chem.general.t01", "chem.general.t99"]),
        ),
      ).toEqual([`${BANK_PATH}: unknown topics chem.general.t99`]);
    });

    it("need enough dedicated questions", () => {
      expect(withBank((b) => (b.questions = b.questions.slice(0, 3)))).toEqual([
        `${BANK_PATH}: pair banks need at least 4 active questions, found 3`,
      ]);
    });

    it("chapter and exam banks cover their whole chapter or section", () => {
      const chapter = {
        ...validBank(),
        id: "chem.general.c01.chapter",
        kind: "chapter" as const,
        topicIds: ["chem.general.t01", "chem.general.t02"],
        questions: [1, 2, 3, 4, 5, 6].map((n) =>
          singleQuestion(`chem.general.c01.chapter.q0${n}`),
        ),
      };
      const { errors } = run({
        files: [
          { path: "quizzes/chem.general.c01.chapter.json", data: chapter },
        ],
        registry: {
          topics: [],
          quizBanks: [{ key: chapter.id, id: chapter.id }],
        },
      });
      expect(errors).toEqual([
        "quizzes/chem.general.c01.chapter.json: topicIds should be every topic of chapter chem.general.c01",
      ]);
    });
  });

  describe("registry", () => {
    it("must list exactly the files on disk", () => {
      const { errors } = run({
        registry: {
          topics: [{ key: "chem.general.t02", error: "Cannot find module" }],
          quizBanks: [
            { key: "chem.general.c01.pair1", id: "chem.general.c01.pair2" },
          ],
        },
      });
      expect(errors).toEqual([
        'lib/content/registry.ts: topic "chem.general.t02" failed to load (Cannot find module)',
        'lib/content/registry.ts: topic "chem.general.t01" has a file but isn\'t registered',
        'lib/content/registry.ts: topic "chem.general.t02" is registered but has no valid file',
        'lib/content/registry.ts: quiz bank "chem.general.c01.pair1" imports the file for "chem.general.c01.pair2"',
      ]);
    });
  });
});
