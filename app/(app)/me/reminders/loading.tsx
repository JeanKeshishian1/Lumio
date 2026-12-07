import { PageSkeleton } from "@/components/shell/PageSkeleton";

/** Shown at once on navigation while this screen loads. */
export default function Loading() {
  return <PageSkeleton back />;
}
