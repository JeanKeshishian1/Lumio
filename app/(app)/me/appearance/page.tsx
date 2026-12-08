import type { Metadata } from "next";
import { HapticsSwitch } from "@/components/feel/HapticsSwitch";
import { PageHeader } from "@/components/shell/PageHeader";
import { ThemePicker } from "@/components/theme/ThemePicker";
import { BackLink } from "@/components/ui/BackLink";

export const metadata: Metadata = { title: "Appearance · Papatya" };

export default function AppearancePage() {
  return (
    <>
      <BackLink href="/me">Me</BackLink>
      <PageHeader title="Appearance">
        Make Papatya feel like yours. Changes save right away.
      </PageHeader>

      <section className="rounded-card bg-surface shadow-card p-6">
        <ThemePicker />
      </section>

      <section className="rounded-card bg-surface shadow-card p-6">
        <HapticsSwitch />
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
    </>
  );
}
