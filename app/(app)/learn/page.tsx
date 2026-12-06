import type { Metadata } from "next";

import { ComingSoon } from "@/components/shell/ComingSoon";
import { PageHeader } from "@/components/shell/PageHeader";

export const metadata: Metadata = { title: "Learn · Lumio" };

export default function LearnPage() {
  return (
    <>
      <PageHeader title="Learn">
        Biology and Chemistry, one topic at a time.
      </PageHeader>
      <ComingSoon>
        Every subject, section, chapter and topic will be listed here, each with
        its progress bar and a checkbox when it&apos;s done.
      </ComingSoon>
    </>
  );
}
