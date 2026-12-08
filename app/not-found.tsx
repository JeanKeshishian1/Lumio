import type { Metadata } from "next";
import Link from "next/link";

import { PapatyaMark } from "@/components/shell/PapatyaMark";

export const metadata: Metadata = { title: "Not found · Papatya" };

/** A page that doesn't exist, such as an old or mistyped link. */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <PapatyaMark size={96} />
      <h1 className="font-serif text-4xl font-semibold">
        Papatya can&apos;t find that page
      </h1>
      <p className="text-muted">
        The link may be old or mistyped. Everything you&apos;ve learned is still
        here.
      </p>
      <Link
        href="/"
        className="bg-accent text-accent-contrast inline-flex min-h-11 items-center justify-center rounded-full px-6 font-bold"
      >
        Back to Today
      </Link>
    </main>
  );
}
