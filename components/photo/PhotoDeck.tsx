"use client";

import { useState, useTransition } from "react";

import { removePhotoCard } from "@/app/(app)/review/photo/actions";
import { FlashcardDeck } from "@/components/flashcards/FlashcardDeck";
import type { SavedPhotoCard } from "@/lib/supabase/photo";

/** The learner's photo cards: practise them as a deck, or tidy the list. */
export function PhotoDeck({ cards }: { cards: SavedPhotoCard[] }) {
  const [practising, setPractising] = useState(false);
  const [removing, startRemoving] = useTransition();

  if (cards.length === 0) {
    return (
      <p className="text-muted text-sm">
        No photo cards yet. The cards you keep show up here.
      </p>
    );
  }

  if (practising) {
    return (
      <FlashcardDeck
        cards={cards}
        // Photo cards aren't part of spaced review, so nothing to save.
        onFinish={async () => {}}
        backHref="/review/photo"
        backLabel="Back to photo cards"
      />
    );
  }

  return (
    <section className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setPractising(true)}
        className="bg-accent text-accent-contrast min-h-12 rounded-full px-6 font-bold"
      >
        Practise {cards.length} card{cards.length === 1 ? "" : "s"}
      </button>
      <ul className="flex flex-col gap-2">
        {cards.map((card) => (
          <li
            key={card.id}
            className="rounded-card bg-surface shadow-card flex items-start gap-3 p-4"
          >
            <div className="flex flex-1 flex-col gap-1 text-sm">
              <p className="font-bold">{card.front}</p>
              <p className="text-muted">{card.back}</p>
            </div>
            <button
              type="button"
              disabled={removing}
              onClick={() => startRemoving(() => void removePhotoCard(card.id))}
              aria-label={`Delete the card "${card.front}"`}
              className="text-danger min-h-11 shrink-0 rounded-full px-3 text-sm font-semibold disabled:opacity-50"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
