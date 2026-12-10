import type { Metadata } from "next";

import { PhotoDeck } from "@/components/photo/PhotoDeck";
import { PhotoScanner } from "@/components/photo/PhotoScanner";
import { PageHeader } from "@/components/shell/PageHeader";
import { BackLink } from "@/components/ui/BackLink";
import { PHOTO_DAILY_LIMIT } from "@/lib/photo/cards";
import { listPhotoCards, scannedToday } from "@/lib/supabase/photo";

export const metadata: Metadata = { title: "Photo cards · Papatya" };

/** Photo-to-flashcard (PLAN 3.14): your own cards from photos of notes. */
export default async function PhotoCardsPage() {
  const [cards, usage] = await Promise.all([
    listPhotoCards(),
    scannedToday().catch(() => undefined),
  ]);
  return (
    <>
      <BackLink href="/review">Review</BackLink>
      <PageHeader title="Photo cards">
        Your own flashcards, made from photos of your notes.
      </PageHeader>
      <PhotoScanner
        left={Math.max(0, PHOTO_DAILY_LIMIT - (usage?.count ?? 0))}
      />
      <h2 className="text-xl font-bold">My photo cards</h2>
      <PhotoDeck cards={cards} />
    </>
  );
}
