import type { Metadata } from "next";

import { ComingSoon } from "@/components/shell/ComingSoon";
import { PageHeader } from "@/components/shell/PageHeader";

export const metadata: Metadata = { title: "Progress · Lumio" };

export default function ProgressPage() {
  return (
    <>
      <PageHeader title="Progress">See how far you&apos;ve come.</PageHeader>
      <ComingSoon>
        Progress bars for each subject and section, your weekly activity and the
        countdown to each exam will live here.
      </ComingSoon>
    </>
  );
}
