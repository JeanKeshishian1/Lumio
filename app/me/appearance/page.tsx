import type { Metadata } from "next";
import Link from "next/link";
import { ThemePicker } from "@/components/theme/ThemePicker";

export const metadata: Metadata = { title: "Appearance · Lumio" };

export default function AppearancePage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-6">
      <Link
        href="/"
        className="text-accent-strong -ml-2 inline-flex min-h-11 w-fit items-center rounded-full px-2 font-semibold"
      >
        ← Back
      </Link>
      <header className="flex flex-col gap-1">
        <h1 className="font-serif text-4xl font-semibold">Appearance</h1>
        <p className="text-muted">
          Make Lumio feel like yours. Changes save right away.
        </p>
      </header>

      <section className="rounded-card bg-surface shadow-card p-6">
        <ThemePicker />
      </section>

      <section
        aria-label="Preview"
        className="rounded-card bg-accent-soft flex flex-col gap-3 p-6"
      >
        <p className="text-accent-strong text-sm font-semibold">Preview</p>
        <p className="font-serif text-2xl font-semibold">
          Cell membrane transport
        </p>
        <p>Three steps left in this topic. You are doing great.</p>
        <div className="flex flex-wrap gap-2 text-sm font-semibold">
          <span className="bg-success-soft text-success rounded-full px-3 py-1">
            Correct
          </span>
          <span className="bg-warn-soft text-warn rounded-full px-3 py-1">
            Review soon
          </span>
          <span className="bg-danger-soft text-danger rounded-full px-3 py-1">
            Try again
          </span>
        </div>
      </section>
    </main>
  );
}
