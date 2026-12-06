import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 p-6">
      <header className="flex flex-col gap-1">
        <p className="text-accent-strong text-sm font-semibold">Lumio</p>
        <h1 className="font-serif text-4xl font-semibold">
          Your study space is being built.
        </h1>
      </header>

      {/* A preview of the summary-card style the Today screen will use. */}
      <section className="rounded-card bg-surface shadow-card flex flex-col gap-4 p-6">
        <p className="text-muted text-sm font-semibold">Today</p>
        <p className="font-serif text-6xl font-semibold">0</p>
        <p>topics done so far. A calm start is still a start.</p>
        <Link
          href="/me/appearance"
          className="bg-accent text-accent-contrast inline-flex min-h-11 items-center justify-center rounded-full px-6 font-bold transition-transform active:scale-95"
        >
          Pick your colors
        </Link>
      </section>
    </main>
  );
}
