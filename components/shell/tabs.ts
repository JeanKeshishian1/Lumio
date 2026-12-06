/**
 * The five main screens (docs/PLAN.md 3.11), in tab bar order.
 * Shown as a bottom tab bar on phones and a side rail on wider screens.
 */
export const TABS = [
  { href: "/", label: "Today", icon: "today" },
  { href: "/learn", label: "Learn", icon: "learn" },
  { href: "/review", label: "Review", icon: "review" },
  { href: "/progress", label: "Progress", icon: "progress" },
  { href: "/me", label: "Me", icon: "me" },
] as const;

export type Tab = (typeof TABS)[number];
export type TabIcon = Tab["icon"];

/**
 * The tab a page belongs to: the one whose path is the page's path or a
 * parent of it, so /learn/chem/... stays under Learn. Today (/) only matches
 * the home page itself. Returns null for pages outside the tabs.
 */
export function activeTab(pathname: string): Tab | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return (
    TABS.find((tab) =>
      tab.href === "/"
        ? path === "/"
        : path === tab.href || path.startsWith(`${tab.href}/`),
    ) ?? null
  );
}
