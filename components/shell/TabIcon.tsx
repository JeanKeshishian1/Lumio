import type { TabIcon as TabIconName } from "./tabs";

/**
 * Line-art icons for the tabs, drawn on a 24px grid in the current text
 * color. The active tab fills the soft shape with the accent.
 */
export function TabIcon({
  name,
  active = false,
}: {
  name: TabIconName;
  active?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name](active)}
    </svg>
  );
}

const fill = (active: boolean) => (active ? "currentColor" : "none");

const PATHS: Record<TabIconName, (active: boolean) => React.ReactNode> = {
  // A small sun: today.
  today: (active) => (
    <>
      <circle cx="12" cy="12" r="4" fill={fill(active)} fillOpacity={0.25} />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </>
  ),
  // An open book: learn.
  learn: (active) => (
    <>
      <path
        d="M12 6.5C10 5 7.5 4.5 4 4.75v13c3.5-.25 6 .25 8 1.75 2-1.5 4.5-2 8-1.75v-13C16.5 4.5 14 5 12 6.5Z"
        fill={fill(active)}
        fillOpacity={0.25}
      />
      <path d="M12 6.5v13" />
    </>
  ),
  // Two cards with a turn arrow: review.
  review: (active) => (
    <>
      <rect
        x="4"
        y="7"
        width="11"
        height="13"
        rx="2.5"
        fill={fill(active)}
        fillOpacity={0.25}
      />
      <path d="M8 4h9.5A2.5 2.5 0 0 1 20 6.5V16" />
      <path d="M7.5 13.5a2.5 2.5 0 1 0 1-2" />
      <path d="M8.5 9.5v2h-2" />
    </>
  ),
  // Rising bars: progress.
  progress: (active) => (
    <>
      <rect
        x="4"
        y="13"
        width="4"
        height="7"
        rx="1.5"
        fill={fill(active)}
        fillOpacity={0.25}
      />
      <rect
        x="10"
        y="9"
        width="4"
        height="11"
        rx="1.5"
        fill={fill(active)}
        fillOpacity={0.25}
      />
      <rect
        x="16"
        y="4"
        width="4"
        height="16"
        rx="1.5"
        fill={fill(active)}
        fillOpacity={0.25}
      />
    </>
  ),
  // A person: me.
  me: (active) => (
    <>
      <circle cx="12" cy="8.5" r="3.5" fill={fill(active)} fillOpacity={0.25} />
      <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
    </>
  ),
};
