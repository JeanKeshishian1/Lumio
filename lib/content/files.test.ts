import { describe, expect, it, vi } from "vitest";

import { createLoaders } from "./files";
import { quizBankFixture, topicFixture } from "./testing/fixtures";

describe("content file loaders", () => {
  it("loads, validates and caches a topic", async () => {
    const load = vi.fn(async () => ({ default: topicFixture() }));
    const { loadTopic } = createLoaders({
      topics: { "chem.general.t01": load },
      quizBanks: {},
    });

    const topic = await loadTopic("chem.general.t01");
    expect(topic?.title).toBe("Matter, the mole and Avogadro's law");
    expect(topic?.questions[0].tags).toEqual([]);

    await loadTopic("chem.general.t01");
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("returns undefined for content that isn't written yet", async () => {
    const { loadTopic, loadQuizBank } = createLoaders({
      topics: {},
      quizBanks: {},
    });
    expect(await loadTopic("chem.general.t01")).toBeUndefined();
    expect(await loadTopic("toString")).toBeUndefined();
    expect(await loadQuizBank("chem.general.c01.pair1")).toBeUndefined();
  });

  it("rejects a file filed under the wrong ID, and retries after a failure", async () => {
    const load = vi.fn(async () => ({ default: topicFixture() }));
    const { loadTopic } = createLoaders({
      topics: { "chem.general.t02": load },
      quizBanks: {},
    });

    await expect(loadTopic("chem.general.t02")).rejects.toThrow(
      /has id "chem.general.t01"/,
    );
    await expect(loadTopic("chem.general.t02")).rejects.toThrow();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("rejects invalid content", async () => {
    const broken = { ...topicFixture(), effort: "huge" };
    const { loadTopic } = createLoaders({
      topics: { "chem.general.t01": async () => ({ default: broken }) },
      quizBanks: {},
    });
    await expect(loadTopic("chem.general.t01")).rejects.toThrow();
  });

  it("loads quiz banks", async () => {
    const { loadQuizBank } = createLoaders({
      topics: {},
      quizBanks: {
        "chem.general.c01.pair1": async () => ({ default: quizBankFixture() }),
      },
    });
    expect((await loadQuizBank("chem.general.c01.pair1"))?.kind).toBe("pair");
  });
});
