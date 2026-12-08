import type { Metadata } from "next";

import { PapatyaMark } from "@/components/shell/PapatyaMark";

export const metadata: Metadata = { title: "Offline · Papatya" };

/**
 * Shown by the service worker when a page can't load without a connection.
 * It is public and static, so it can be cached ahead of time.
 */
export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <PapatyaMark size={96} />
      <h1 className="font-serif text-4xl font-semibold">You&apos;re offline</h1>
      <p className="text-muted">
        Papatya will be right here when you&apos;re back online. Check your
        connection, then try again.
      </p>
      {/* A full page load, not a client-side one, so it goes back to the
          network and the service worker. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a
        href="/"
        className="bg-accent text-accent-contrast inline-flex min-h-11 items-center justify-center rounded-full px-6 font-bold"
      >
        Try again
      </a>
    </main>
  );
}
