import type { ReactNode } from "react";

/** A friendly card for a screen whose feature hasn't been built yet. */
export function ComingSoon({ children }: { children: ReactNode }) {
  return (
    <section className="rounded-card bg-accent-soft flex flex-col gap-2 p-6">
      <p className="text-accent-strong text-sm font-semibold">Coming soon</p>
      <p>{children}</p>
    </section>
  );
}
