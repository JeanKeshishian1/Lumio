import { describe, expect, it } from "vitest";

import {
  MAX_CARDS,
  MAX_FRONT,
  cleanCards,
  cleanPhoto,
  photoMessages,
  photoOptions,
  readCards,
} from "./cards";

describe("cleanPhoto", () => {
  it("takes JPEG, PNG and WebP data URLs", () => {
    expect(cleanPhoto("data:image/jpeg;base64,AAAA")).toBeDefined();
    expect(cleanPhoto("data:image/png;base64,iVBORw0KGgo=")).toBeDefined();
    expect(cleanPhoto("data:image/webp;base64,UklGR+/9")).toBeDefined();
  });

  it("refuses anything else", () => {
    expect(cleanPhoto("https://example.com/a.jpg")).toBeUndefined();
    expect(cleanPhoto("data:image/svg+xml;base64,AAAA")).toBeUndefined();
    expect(cleanPhoto("data:image/jpeg;base64,<script>")).toBeUndefined();
    expect(cleanPhoto(42)).toBeUndefined();
    expect(
      cleanPhoto(`data:image/jpeg;base64,${"A".repeat(2_000_000)}`),
    ).toBeUndefined();
  });
});

describe("photoMessages", () => {
  it("sends the rules, then the photo as an image_url part", () => {
    const [system, user] = photoMessages("data:image/jpeg;base64,AAAA");
    expect(system.role).toBe("system");
    expect(system.content).toContain("JSON");
    expect(user.content).toContainEqual({
      type: "image_url",
      image_url: { url: "data:image/jpeg;base64,AAAA" },
    });
  });

  it("turns gemma's thinking off", () => {
    expect(photoOptions("@cf/google/gemma-4-26b-a4b-it")).toMatchObject({
      chat_template_kwargs: { enable_thinking: false },
    });
    expect(
      photoOptions("@cf/meta/llama-4-scout-17b-16e-instruct"),
    ).toHaveProperty("max_tokens");
  });
});

describe("readCards", () => {
  it("reads a JSON list, even in a code fence with chatter", () => {
    expect(
      readCards(
        'Here you go:\n```json\n[{"front": "What is ATP?", "back": "The cell\'s energy currency."}]\n```',
      ),
    ).toEqual([{ front: "What is ATP?", back: "The cell's energy currency." }]);
  });

  it("is undefined without a list", () => {
    expect(readCards("Sorry, I can't read that.")).toBeUndefined();
    expect(readCards("[not json]")).toBeUndefined();
  });

  it("reads an empty list as no cards", () => {
    expect(readCards("[]")).toEqual([]);
  });
});

describe("cleanCards", () => {
  it("drops empty, malformed and repeated cards", () => {
    expect(
      cleanCards([
        { front: " Mitosis ", back: "Cell  division\ninto two." },
        { front: "mitosis", back: "Again" },
        { front: "", back: "x" },
        { front: "No back" },
        "text",
        null,
      ]),
    ).toEqual([{ front: "Mitosis", back: "Cell division into two." }]);
  });

  it("caps the count and the length", () => {
    const many = Array.from({ length: 30 }, (_, i) => ({
      front: `Q${i} ${"x".repeat(400)}`,
      back: "A",
    }));
    const cards = cleanCards(many);
    expect(cards).toHaveLength(MAX_CARDS);
    expect(cards[0].front.length).toBe(MAX_FRONT);
  });

  it("is empty for anything but a list", () => {
    expect(cleanCards({ front: "a", back: "b" })).toEqual([]);
  });
});
