import type { LumiMood } from "@/lib/domain/today";

const LABELS: Record<LumiMood, string> = {
  glowing: "Lumi the firefly, glowing happily",
  sleepy: "Lumi the firefly, a little sleepy",
  blanket: "Lumi the firefly, cosy under a blanket",
  party: "Lumi the firefly, wearing a party hat",
};

/**
 * Lumi, Papatya's pastel firefly (PLAN 3.7), in line art. Colors come from
 * the theme tokens, so Lumi follows the accent and dark mode.
 */
export function Lumi({ mood, size = 96 }: { mood: LumiMood; size?: number }) {
  const lit = mood === "glowing" || mood === "party";
  const eyesClosed = mood === "sleepy";
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label={LABELS[mood]}
      className="text-accent-strong shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {lit ? (
        <circle
          cx="60"
          cy="86"
          r="30"
          className="fill-accent-soft"
          stroke="none"
        />
      ) : null}
      {/* Wings */}
      <ellipse
        cx="38"
        cy="62"
        rx="18"
        ry="10"
        transform="rotate(-30 38 62)"
        className="fill-surface"
      />
      <ellipse
        cx="82"
        cy="62"
        rx="18"
        ry="10"
        transform="rotate(30 82 62)"
        className="fill-surface"
      />
      {/* Antennae */}
      <path d="M53 34c-4-9-9-13-15-14" />
      <path d="M67 34c4-9 9-13 15-14" />
      <circle cx="37" cy="20" r="3" className="fill-accent" />
      <circle cx="83" cy="20" r="3" className="fill-accent" />
      {/* Glowing tail, then body and head */}
      <ellipse
        cx="60"
        cy="88"
        rx="15"
        ry="17"
        className={lit ? "fill-accent" : "fill-surface-sunken"}
      />
      <ellipse cx="60" cy="68" rx="14" ry="12" className="fill-surface" />
      <circle cx="60" cy="44" r="15" className="fill-surface" />
      {/* Face */}
      {eyesClosed ? (
        <>
          <path d="M51 44q3 3 6 0" />
          <path d="M63 44q3 3 6 0" />
        </>
      ) : (
        <>
          <circle cx="54" cy="43" r="2" className="fill-current" />
          <circle cx="66" cy="43" r="2" className="fill-current" />
        </>
      )}
      <path d={eyesClosed ? "M57 51h6" : "M55 50q5 4 10 0"} />
      {mood === "sleepy" ? (
        <g strokeWidth={2.5}>
          <path d="M84 30h7l-7 8h7" />
          <path d="M96 18h5l-5 6h5" />
        </g>
      ) : null}
      {mood === "blanket" ? (
        <path
          d="M40 72q20-8 40 0l4 26q-24 8-48 0z"
          className="fill-accent-soft"
        />
      ) : null}
      {mood === "party" ? (
        <>
          <path d="M50 32l10-24 10 24z" className="fill-accent-soft" />
          <circle cx="60" cy="8" r="3" className="fill-accent" />
          <circle
            cx="24"
            cy="36"
            r="2.5"
            className="fill-accent"
            stroke="none"
          />
          <circle
            cx="98"
            cy="40"
            r="2.5"
            className="fill-accent"
            stroke="none"
          />
          <circle cx="92" cy="14" r="2" className="fill-accent" stroke="none" />
        </>
      ) : null}
    </svg>
  );
}
