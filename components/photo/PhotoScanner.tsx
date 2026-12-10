"use client";

import { useRef, useState, useTransition } from "react";

import { keepPhotoCards, scanPhoto } from "@/app/(app)/review/photo/actions";
import {
  MAX_BACK,
  MAX_FRONT,
  PHOTO_MAX_SIDE,
  type PhotoCard,
} from "@/lib/photo/cards";

/**
 * Snap or pick a photo of notes, get draft flashcards back, edit or drop
 * any of them, then keep the rest (PLAN 3.14). The photo is shrunk in the
 * browser first, so only a small JPEG is sent, and it is never stored.
 */
export function PhotoScanner({ left: initialLeft }: { left: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [left, setLeft] = useState(initialLeft);
  const [cards, setCards] = useState<PhotoCard[]>([]);
  const [message, setMessage] = useState<string>();
  const [busy, start] = useTransition();

  const onPhoto = (file: File | undefined) => {
    if (!file) return;
    setMessage(undefined);
    start(async () => {
      try {
        const photo = await shrink(file);
        const result = await scanPhoto(photo);
        if (result.left !== undefined) setLeft(result.left);
        if (result.ok) {
          setCards(result.cards);
        } else {
          setMessage(result.error);
        }
      } catch {
        setMessage("That photo couldn't be read. Try another.");
      } finally {
        if (input.current) input.current.value = "";
      }
    });
  };

  const keep = () => {
    start(async () => {
      const ok = await keepPhotoCards(cards);
      if (ok) {
        setMessage(
          `Kept ${cards.length} card${cards.length === 1 ? "" : "s"}. They're in your deck below.`,
        );
        setCards([]);
      } else {
        setMessage("Couldn't save the cards. Try again.");
      }
    });
  };

  const edit = (i: number, side: keyof PhotoCard, text: string) =>
    setCards(cards.map((c, j) => (j === i ? { ...c, [side]: text } : c)));

  return (
    <section className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-bold">Make cards from a photo</h2>
        <p className="text-muted text-sm">
          Snap a page of your notes and Papatya writes flashcards from it. Check
          them before you keep them: Papatya can misread things. The photo
          isn&apos;t saved. {left} photo{left === 1 ? "" : "s"} left today.
        </p>
      </div>

      <label
        className={`bg-accent text-accent-contrast flex min-h-12 cursor-pointer items-center justify-center rounded-full px-6 font-bold ${
          busy || left <= 0 ? "pointer-events-none opacity-50" : ""
        }`}
      >
        {busy && cards.length === 0
          ? "Reading your notes…"
          : "Take or choose a photo"}
        <input
          ref={input}
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={busy || left <= 0}
          onChange={(e) => onPhoto(e.target.files?.[0])}
        />
      </label>

      <p role="status" aria-live="polite" className="text-sm">
        {message}
      </p>

      {cards.length ? (
        <div className="flex flex-col gap-3">
          <p className="font-semibold">
            {cards.length} draft card{cards.length === 1 ? "" : "s"}
          </p>
          <ol className="flex flex-col gap-3">
            {cards.map((card, i) => (
              <li
                key={i}
                className="bg-surface-sunken flex flex-col gap-2 rounded-2xl p-3"
              >
                <label className="flex flex-col gap-1 text-sm">
                  <span className="text-muted font-semibold">Front</span>
                  <textarea
                    value={card.front}
                    maxLength={MAX_FRONT}
                    rows={2}
                    onChange={(e) => edit(i, "front", e.target.value)}
                    className="bg-surface border-border rounded-xl border p-2"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  <span className="text-muted font-semibold">Back</span>
                  <textarea
                    value={card.back}
                    maxLength={MAX_BACK}
                    rows={3}
                    onChange={(e) => edit(i, "back", e.target.value)}
                    className="bg-surface border-border rounded-xl border p-2"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setCards(cards.filter((_, j) => j !== i))}
                  className="text-danger min-h-11 self-end rounded-full px-4 text-sm font-semibold"
                >
                  Remove card {i + 1}
                </button>
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={keep}
              disabled={busy}
              className="bg-accent text-accent-contrast min-h-12 flex-1 rounded-full px-6 font-bold disabled:opacity-50"
            >
              Keep {cards.length} card{cards.length === 1 ? "" : "s"}
            </button>
            <button
              type="button"
              onClick={() => setCards([])}
              disabled={busy}
              className="border-border text-accent-strong min-h-12 rounded-full border px-6 font-semibold"
            >
              Throw them away
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

/** The photo as a JPEG data URL, no longer than PHOTO_MAX_SIDE a side. */
async function shrink(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(
    1,
    PHOTO_MAX_SIDE / Math.max(bitmap.width, bitmap.height),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.8);
}
