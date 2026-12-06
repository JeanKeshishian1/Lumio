import { describe, expect, it } from "vitest";

import {
  chapterFraction,
  isChapterComplete,
  isTopicComplete,
  ladderQuizzes,
  sectionFraction,
  subjectFraction,
  toPercent,
  topicFraction,
  topicSteps,
  type TopicFacts,
} from "./progress";

const none: TopicFacts = {
  explanationRead: false,
  exercisesDone: false,
  quizPassed: false,
};
const all: TopicFacts = {
  explanationRead: true,
  exercisesDone: true,
  quizPassed: true,
};

describe("topic progress", () => {
  it("has exercises only for calculation topics", () => {
    expect(topicSteps(false)).toEqual(["explanationRead", "quizPassed"]);
    expect(topicSteps(true)).toHaveLength(3);
  });

  it("counts the steps that are done", () => {
    expect(topicFraction(undefined, false)).toBe(0);
    expect(topicFraction(none, true)).toBe(0);
    expect(topicFraction({ ...none, explanationRead: true }, false)).toBe(0.5);
    expect(topicFraction({ ...none, explanationRead: true }, true)).toBeCloseTo(
      1 / 3,
    );
    expect(topicFraction(all, true)).toBe(1);
  });

  it("ignores exercises for topics without calculations", () => {
    const facts = { ...all, exercisesDone: false };
    expect(isTopicComplete(facts, false)).toBe(true);
    expect(isTopicComplete(facts, true)).toBe(false);
  });
});

describe("chapter progress", () => {
  it("has the ladder quizzes from the plan", () => {
    expect(ladderQuizzes(2)).toEqual(["chapter"]);
    expect(ladderQuizzes(3)).toEqual(["pair1", "chapter"]);
    expect(ladderQuizzes(4)).toEqual(["pair1", "pair2", "chapter"]);
  });

  it("counts ladder quizzes as extra steps", () => {
    // 3 topics and the pair quiz done, chapter quiz not yet: 4 of 5 steps.
    expect(chapterFraction([1, 1, 1], [true, false])).toBeCloseTo(4 / 5);
    expect(chapterFraction([0.5, 0, 0], [false, false])).toBeCloseTo(0.1);
    expect(chapterFraction([1, 1], [true])).toBe(1);
    expect(chapterFraction([], [])).toBe(0);
  });

  it("is complete only with every topic and ladder quiz", () => {
    expect(isChapterComplete([true, true, true], [true, true])).toBe(true);
    expect(isChapterComplete([true, true, true], [true, false])).toBe(false);
  });
});

describe("section and subject progress", () => {
  it("weights chapters by topics and adds the section exam", () => {
    // Chapters of 3 and 4 topics, both done, exam not passed: 7 of 8.
    const chapters = [
      { fraction: 1, topics: 3 },
      { fraction: 1, topics: 4 },
    ];
    expect(sectionFraction(chapters, false)).toBeCloseTo(7 / 8);
    expect(sectionFraction(chapters, true)).toBe(1);
  });

  it("weights sections by topics", () => {
    // Botany (2 topics) done, Zoology (13) untouched.
    expect(
      subjectFraction([
        { fraction: 1, topics: 2 },
        { fraction: 0, topics: 13 },
      ]),
    ).toBeCloseTo(2 / 15);
    expect(subjectFraction([])).toBe(0);
  });
});

describe("toPercent", () => {
  it("rounds, clamps and never shows 100 before it's done", () => {
    expect(toPercent(0)).toBe(0);
    expect(toPercent(0.333)).toBe(33);
    expect(toPercent(0.996)).toBe(99);
    expect(toPercent(1)).toBe(100);
    expect(toPercent(1.2)).toBe(100);
    expect(toPercent(-1)).toBe(0);
  });
});
