"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { isTabScreen } from "./tabs";

/**
 * The page column. Phone first; on laptops the five tab screens widen for
 * their multi-column grids, while lessons, quizzes and settings keep a
 * comfortable reading width.
 */
export function Main({ children }: { children: ReactNode }) {
  const wide = isTabScreen(usePathname());
  return (
    <main
      id="main"
      tabIndex={-1}
      className={`mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] focus:outline-none md:max-w-2xl md:px-8 md:pt-10 md:pb-10 lg:px-12 lg:pt-12 ${
        wide ? "lg:max-w-5xl" : "lg:max-w-3xl"
      }`}
    >
      {children}
    </main>
  );
}
