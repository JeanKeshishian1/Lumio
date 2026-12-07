"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";

import { Markdown } from "@/components/content/Markdown";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Flashcard } from "@/lib/content";
import {
  answerCard,
  deckResults,
  firstTryCount,
  isDeckFinished,
  startDeck,
} from "@/lib/learn/deck";

/**
 * A round of flashcards: tap the card to turn it over, then say whether you
 * knew it. Again brings the card back later in the round. Finishing the
 * round calls `onFinish` once with how each card went.
 */
export function FlashcardDeck({
  cards,
  onFinish,
  backHref,
  backLabel = "Back to the topic",
}: {
  cards: Flashcard[];
  onFinish: (results: { cardId: string; knew: boolean }[]) => Promise<void>;
  backHref: string;
  backLabel?: string;
}) {
  const byId = new Map(cards.map((card) => [card.id, card]));
  const [deck, setDeck] = useState(() => startDeck(cards.map((c) => c.id)));
  const [flipped, setFlipped] = useState(false);
  const [saving, startSaving] = useTransition();
  const [saveFailed, setSaveFailed] = useState(false);
  const saved = useRef(false);
  const finished = isDeckFinished(deck);

  useEffect(() => {
    if (!finished || saved.current) return;
    saved.current = true;
    startSaving(async () => {
      try {
        await onFinish(deckResults(deck));
      } catch {
        setSaveFailed(true);
      }
    });
  }, [finished, onFinish, deck]);

  if (finished) {
    const firstTry = firstTryCount(deck);
    return (
      <section className="rounded-card bg-surface shadow-card flex flex-col items-center gap-4 p-8 text-center">
        <p className="font-serif text-5xl font-semibold">{cards.length}</p>
        <h2 className="text-xl font-bold">cards done!</h2>
        <p className="text-muted">
          {firstTry === cards.length
            ? "You knew every one on the first try. Brilliant."
            : `${firstTry} on the first try. The others will stick a little more each time.`}
        </p>
        <p role="status" className="text-muted text-sm">
          {saving ? "Saving…" : saveFailed ? "Couldn't save this round." : ""}
        </p>
        <div className="flex w-full flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              setDeck(startDeck(cards.map((c) => c.id)));
              setFlipped(false);
            }}
            className="border-border text-accent-strong min-h-11 rounded-full border px-6 font-semibold"
          >
            Go again
          </button>
          <Link
            href={backHref}
            className="bg-accent text-accent-contrast flex min-h-11 items-center justify-center rounded-full px-6 font-bold"
          >
            {backLabel}
          </Link>
        </div>
      </section>
    );
  }

  const card = byId.get(deck.queue[0])!;
  const answer = (kind: "again" | "got") => {
    setDeck((current) => answerCard(current, kind));
    setFlipped(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-muted flex justify-between text-sm font-semibold">
          <span>
            {deck.done.length} of {cards.length} put away
          </span>
          <span>{deck.queue.length} to go</span>
        </p>
        <ProgressBar
          fraction={deck.done.length / cards.length}
          label="Flashcards put away"
        />
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={
          flipped ? "Card answer. Tap to see the question" : "Tap to turn over"
        }
        className="min-h-72 w-full text-left perspective-[1200px]"
      >
        <span
          className={`relative grid min-h-72 transition-transform duration-500 transform-3d ${
            flipped ? "rotate-y-180" : ""
          }`}
        >
          <span className="rounded-card bg-surface shadow-card col-start-1 row-start-1 flex flex-col justify-between gap-4 p-7 backface-hidden">
            <span className="text-accent-strong text-sm font-semibold">
              Question
            </span>
            <span className="font-serif text-3xl font-semibold">
              {card.front}
            </span>
            <span className="text-muted text-sm">Tap to turn over</span>
          </span>
          <span className="rounded-card bg-accent-soft col-start-1 row-start-1 flex rotate-y-180 flex-col justify-between gap-4 p-7 backface-hidden">
            <span className="text-accent-strong text-sm font-semibold">
              {card.front}
            </span>
            <span className="text-lg">
              <Markdown source={card.back} />
            </span>
            <span className="text-muted text-sm">Did you know it?</span>
          </span>
        </span>
      </button>

      {/* Read the answer aloud once the card is turned over. */}
      <p aria-live="polite" className="sr-only">
        {flipped ? card.back : ""}
      </p>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => answer("again")}
          disabled={!flipped}
          className="border-border text-text min-h-12 rounded-full border px-4 font-bold disabled:opacity-50"
        >
          Again
        </button>
        <button
          type="button"
          onClick={() => answer("got")}
          disabled={!flipped}
          className="bg-accent text-accent-contrast min-h-12 rounded-full px-4 font-bold transition-transform active:scale-95 disabled:opacity-50"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
