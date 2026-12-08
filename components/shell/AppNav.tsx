"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { PapatyaMark } from "./PapatyaMark";
import { TabIcon } from "./TabIcon";
import { TABS, activeTab } from "./tabs";

/**
 * The main navigation: a bottom tab bar on phones, a side rail from the md
 * breakpoint up. One <nav> for both, so screen readers find one landmark.
 */
export function AppNav() {
  const current = activeTab(usePathname());

  return (
    <nav
      aria-label="Main"
      className="border-border bg-surface fixed inset-x-0 bottom-0 z-20 border-t pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:order-first md:flex md:h-dvh md:w-56 md:shrink-0 md:flex-col md:gap-6 md:border-t-0 md:border-r md:px-3 md:pt-6 md:pb-6 lg:w-64"
    >
      <Link
        href="/"
        className="hidden min-h-11 items-center gap-2 rounded-full px-3 font-serif text-2xl font-semibold md:flex"
      >
        <PapatyaMark />
        Papatya
      </Link>

      <ul className="mx-auto flex max-w-md md:mx-0 md:max-w-none md:flex-col md:gap-1">
        {TABS.map((tab) => {
          const active = tab === current;
          return (
            <li key={tab.href} className="flex-1 md:flex-none">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`group flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold md:min-h-12 md:flex-row md:justify-start md:gap-3 md:rounded-full md:px-3 md:text-base ${
                  active
                    ? "text-text md:bg-accent-soft"
                    : "text-muted hover:text-text"
                }`}
              >
                <span
                  className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors md:h-auto md:w-auto ${
                    active
                      ? "bg-accent-soft text-accent-strong"
                      : "group-hover:bg-surface-sunken md:group-hover:bg-transparent"
                  }`}
                >
                  <TabIcon name={tab.icon} active={active} />
                </span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
