/**
 * A flashcard round (docs/PLAN.md 3.1 and 3.4): cards come up in order;
 * "Got it" puts a card away, "Again" sends it to the back of the queue so
 * it comes round once more. The round ends when every card is put away.
 * Pure, so the deck component only holds the state.
 */
export type DeckState = {
  /** Card IDs still to go, the current one first. */
  queue: string[];
  /** Cards put away, in the order they were got. */
  done: string[];
  /** How many times each card was marked Again. */
  again: Record<string, number>;
};

export function startDeck(cardIds: string[]): DeckState {
  return { queue: [...cardIds], done: [], again: {} };
}

export function answerCard(
  state: DeckState,
  answer: "again" | "got",
): DeckState {
  const [current, ...rest] = state.queue;
  if (current === undefined) return state;
  if (answer === "got") {
    return { ...state, queue: rest, done: [...state.done, current] };
  }
  return {
    ...state,
    queue: [...rest, current],
    again: { ...state.again, [current]: (state.again[current] ?? 0) + 1 },
  };
}

export function isDeckFinished(state: DeckState): boolean {
  return state.queue.length === 0;
}

/** Cards got on the first try, for the end-of-round message. */
export function firstTryCount(state: DeckState): number {
  return state.done.filter((id) => !state.again[id]).length;
}

/**
 * How each card went, for spaced review (PLAN 3.4): known means "Got it"
 * on the first try; any "Again" means not yet.
 */
export function deckResults(
  state: DeckState,
): { cardId: string; knew: boolean }[] {
  return state.done.map((cardId) => ({ cardId, knew: !state.again[cardId] }));
}
