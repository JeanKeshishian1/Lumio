import { describe, expect, it } from "vitest";

import rawSyllabus from "@/content/syllabus.json";

import { chapterSizes } from "./chapters";
import { ID_PATTERNS } from "./ids";
import {
  buildIndex,
  getChapter,
  getSection,
  getSubject,
  getSyllabus,
  getTopicEntry,
  listTopics,
  nextTopic,
} from "./syllabus";

describe("content/syllabus.json", () => {
  it("has the 129 topics of the two PDFs", () => {
    expect(listTopics()).toHaveLength(129);
    expect(listTopics("bio")).toHaveLength(88);
    expect(listTopics("chem")).toHaveLength(41);
  });

  it("has the section sizes from docs/PLAN.md 2, in PDF order", () => {
    const sizes = getSyllabus().subjects.flatMap((subject) =>
      subject.sections.map((section) => [
        section.id,
        section.chapters.reduce((n, c) => n + c.topics.length, 0),
      ]),
    );
    expect(sizes).toEqual([
      ["bio.botany", 2],
      ["bio.zoology", 13],
      ["bio.body", 14],
      ["bio.general", 59],
      ["chem.general", 12],
      ["chem.inorganic", 13],
      ["chem.organic", 16],
    ]);
  });

  it("splits every section into chapters by the chapter rule", () => {
    for (const subject of getSyllabus().subjects) {
      for (const section of subject.sections) {
        const sizes = section.chapters.map((c) => c.topics.length);
        const total = sizes.reduce((a, b) => a + b, 0);
        expect(sizes, section.id).toEqual(chapterSizes(total));
      }
    }
  });

  it("numbers chapters and topics consistently with their IDs", () => {
    for (const subject of getSyllabus().subjects) {
      for (const section of subject.sections) {
        expect(section.id.startsWith(`${subject.id}.`)).toBe(true);
        section.chapters.forEach((chapter, i) => {
          const n = String(i + 1).padStart(2, "0");
          expect(chapter.id).toBe(`${section.id}.c${n}`);
          for (const topic of chapter.topics) {
            const t = String(topic.number).padStart(2, "0");
            expect(topic.id).toBe(`${section.id}.t${t}`);
            expect(topic.id).toMatch(ID_PATTERNS.topic);
          }
        });
      }
    }
  });

  it("keeps the PDF numbering, which runs on across Chemistry sections", () => {
    const numbers = (subjectId: "bio" | "chem") =>
      listTopics(subjectId).map((entry) => entry.topic.number);
    expect(numbers("chem")).toEqual(
      Array.from({ length: 41 }, (_, i) => i + 1),
    );
    expect(getTopicEntry("chem.organic.t26")?.chapter.id).toBe(
      "chem.organic.c01",
    );
    expect(getTopicEntry("bio.general.t59")?.chapter.id).toBe(
      "bio.general.c20",
    );
  });

  it("keeps the PDF's bullet points as subtopics", () => {
    expect(getTopicEntry("bio.body.t11")?.topic.subtopics).toHaveLength(4);
    expect(getTopicEntry("bio.body.t03")?.topic.subtopics[1]).toBe(
      "Peripheral nervous system (PNS).",
    );
  });
});

describe("syllabus loaders", () => {
  it("finds subjects, sections, chapters and topics by ID", () => {
    expect(getSubject("chem")?.title).toBe("Chemistry");
    expect(getSection("bio.zoology")?.chapters).toHaveLength(4);
    expect(getChapter("bio.zoology.c04")?.topics).toHaveLength(4);

    const entry = getTopicEntry("bio.zoology.t07");
    expect(entry?.topic.number).toBe(7);
    expect(entry?.section.id).toBe("bio.zoology");
    expect(entry?.subject.id).toBe("bio");
    expect(getTopicEntry("bio.zoology.t99")).toBeUndefined();
  });

  it("walks topics in PDF order within a subject", () => {
    expect(nextTopic("bio.botany.t02")?.topic.id).toBe("bio.zoology.t01");
    expect(nextTopic("chem.general.t12")?.topic.id).toBe("chem.inorganic.t13");
    expect(nextTopic("chem.organic.t41")).toBeUndefined();
    expect(nextTopic("nope")).toBeUndefined();
  });

  it("rejects a syllabus with a duplicate ID", () => {
    const copy = structuredClone(rawSyllabus);
    const chapter = copy.subjects[0].sections[0].chapters[0];
    chapter.topics[1] = { ...chapter.topics[0] };
    expect(() => buildIndex(copy)).toThrow(/Duplicate syllabus ID/);
  });

  it("rejects a syllabus that doesn't match the schema", () => {
    const copy = structuredClone(rawSyllabus);
    copy.subjects[0].sections[0].id = "Botany";
    expect(() => buildIndex(copy)).toThrow();
  });
});
