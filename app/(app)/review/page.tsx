import type { Metadata } from "next";

import { ComingSoon } from "@/components/shell/ComingSoon";
import { PageHeader } from "@/components/shell/PageHeader";

export const metadata: Metadata = { title: "Review · Lumio" };

export default function ReviewPage() {
  return (
    <>
      <PageHeader title="Review">
        A little practice now keeps it fresh later.
      </PageHeader>
      <ComingSoon>
        Questions to look at again, your flashcards and your mistakes notebook
        will show up here.
      </ComingSoon>
    </>
  );
}
