import Link from "next/link";
import type { ReactNode } from "react";

/**
 * The back button at the top of a screen: an accent pill with a chevron
 * in a small circle and the name of the page it goes back to.
 */
export function BackLink({
  href,
  children,
}: {
  href: string;
  /** The previous page's name, e.g. "Chemistry" or "Me". */
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="bg-accent text-accent-contrast inline-flex min-h-11 w-fit max-w-full items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 font-bold transition-transform active:scale-95"
    >
      <span
        aria-hidden="true"
        className="bg-surface text-accent-strong flex size-8 shrink-0 items-center justify-center rounded-full"
      >
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </span>
      <span className="truncate">
        <span className="sr-only">Back to </span>
        {children}
      </span>
    </Link>
  );
}
