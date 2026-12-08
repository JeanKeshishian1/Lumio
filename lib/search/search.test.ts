import { describe, expect, it } from "vitest";

import {
  markMatches,
  normalize,
  plainText,
  queryWords,
  searchTopics,
  snippetAround,
  type SearchDoc,
} from "./search";

const docs: SearchDoc[] = [
  {
    topicId: "bio.general.t11",
    subjectId: "bio",
    title: "Mitochondria and plastids",
    place: "Biology · General biology",
    fields: [
      { kind: "title", text: "Mitochondria and plastids" },
      { kind: "heading", text: "Power stations", part: 1 },
      {
        kind: "body",
        text: "**Mitochondria** make ATP by cellular respiration.",
        part: 1,
      },
      { kind: "heading", text: "Chloroplasts", part: 2 },
      { kind: "body", text: "Chloroplasts carry out photosynthesis.", part: 2 },
    ],
  },
  {
    topicId: "bio.general.t12",
    subjectId: "bio",
    title: "Photosynthesis",
    place: "Biology · General biology",
    fields: [
      { kind: "title", text: "Photosynthesis" },
      { kind: "body", text: "Light reactions make ATP and NADPH.", part: 1 },
    ],
  },
];

describe("normalize and queryWords", () => {
  it("lowers case, drops accents and Markdown marks", () => {
    expect(normalize("**Café**  au_lait")).toBe("cafe au lait");
  });

  it("keeps words of two characters or more, once each", () => {
    expect(queryWords("ATP a atp pH")).toEqual(["atp", "ph"]);
  });
});

describe("searchTopics", () => {
  it("ranks a title match above a body match", () => {
    const hits = searchTopics(docs, "photosynthesis");
    expect(hits.map((h) => h.topicId)).toEqual([
      "bio.general.t12",
      "bio.general.t11",
    ]);
    expect(hits[1].part).toBe(2);
    expect(hits[1].snippet).toBe("Chloroplasts carry out photosynthesis.");
  });

  it("needs every word of the query", () => {
    expect(searchTopics(docs, "atp respiration").map((h) => h.topicId)).toEqual(
      ["bio.general.t11"],
    );
  });

  it("finds the start of a word", () => {
    expect(searchTopics(docs, "mito")[0].topicId).toBe("bio.general.t11");
  });

  it("returns nothing for an empty or one-letter query", () => {
    expect(searchTopics(docs, "")).toEqual([]);
    expect(searchTopics(docs, "a")).toEqual([]);
  });

  it("leaves the snippet out when only the title matched", () => {
    const [hit] = searchTopics(docs, "plastids");
    expect(hit.snippet).toBeUndefined();
  });

  it("respects the limit", () => {
    expect(searchTopics(docs, "atp", 1)).toHaveLength(1);
  });
});

describe("snippets", () => {
  it("strips Markdown", () => {
    expect(plainText("- **Bold** and *it*\n- next")).toBe("Bold and it next");
  });

  it("cuts long text around the first match", () => {
    const text = `${"lorem ".repeat(60)}enzyme ${"ipsum ".repeat(60)}`;
    const snip = snippetAround(text, ["enzyme"], 80);
    expect(snip.startsWith("…")).toBe(true);
    expect(snip.endsWith("…")).toBe(true);
    expect(snip).toContain("enzyme");
    expect(snip.length).toBeLessThanOrEqual(82);
  });

  it("marks matches without changing the text", () => {
    const pieces = markMatches("ATP and atp", ["atp"]);
    expect(pieces).toEqual([
      { text: "ATP", match: true },
      { text: " and ", match: false },
      { text: "atp", match: true },
    ]);
    expect(markMatches("x", [])).toEqual([{ text: "x", match: false }]);
  });
});
