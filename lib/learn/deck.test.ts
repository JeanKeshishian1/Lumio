import { describe, expect, it } from "vitest";

import {
  answerCard,
  deckResults,
  firstTryCount,
  isDeckFinished,
  startDeck,
} from "./deck";

describe("flashcard deck", () => {
  it("puts away cards marked Got it", () => {
    let deck = startDeck(["a", "b"]);
    deck = answerCard(deck, "got");
    expect(deck.queue).toEqual(["b"]);
    deck = answerCard(deck, "got");
    expect(isDeckFinished(deck)).toBe(true);
    expect(firstTryCount(deck)).toBe(2);
  });

  it("sends Again cards to the back until they're got", () => {
    let deck = startDeck(["a", "b", "c"]);
    deck = answerCard(deck, "again"); // a to the back
    expect(deck.queue).toEqual(["b", "c", "a"]);
    deck = answerCard(deck, "got");
    deck = answerCard(deck, "got");
    deck = answerCard(deck, "again"); // a again, still the only card
    expect(deck.queue).toEqual(["a"]);
    deck = answerCard(deck, "got");
    expect(isDeckFinished(deck)).toBe(true);
    expect(deck.again).toEqual({ a: 2 });
    expect(firstTryCount(deck)).toBe(2);
  });

  it("ignores answers once finished", () => {
    const deck = startDeck([]);
    expect(answerCard(deck, "got")).toBe(deck);
  });
});

describe("deckResults", () => {
  it("knows a card only when it was got on the first try", () => {
    let deck = startDeck(["a", "b"]);
    deck = answerCard(deck, "again");
    deck = answerCard(deck, "got");
    deck = answerCard(deck, "got");
    expect(deckResults(deck)).toEqual([
      { cardId: "b", knew: true },
      { cardId: "a", knew: false },
    ]);
  });
});
