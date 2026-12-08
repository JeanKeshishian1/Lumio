/** Papatya's savage line on Today (PLAN 3.12). */
export function SavageCard({ line }: { line: string }) {
  return (
    <section
      aria-label="Papatya says"
      className="rounded-card bg-danger-soft flex flex-col gap-1 p-5"
    >
      <p className="text-danger text-sm font-semibold">
        <span aria-hidden="true">🌶️ </span>Papatya says
      </p>
      <p className="text-lg font-semibold">{line}</p>
    </section>
  );
}
