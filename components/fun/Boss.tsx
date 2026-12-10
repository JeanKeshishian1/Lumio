import type { BossLook, BossTint } from "@/lib/domain/boss";

export type BossMood = "idle" | "hurt" | "taunt" | "defeated";

const BODY: Record<BossTint, string> = {
  success: "fill-success-soft",
  warn: "fill-warn-soft",
  danger: "fill-danger-soft",
  accent: "fill-accent-soft",
  ice: "fill-ice-soft",
};

/**
 * A boss (PLAN 3.14) in the app's line-art style: a round, grumpy blob with
 * its section's trademark on top. Colours come from theme tokens, so it
 * follows the accent and dark mode.
 */
export function Boss({
  look,
  tint,
  mood = "idle",
  size = 120,
  label,
}: {
  look: BossLook;
  tint: BossTint;
  mood?: BossMood;
  size?: number;
  label: string;
}) {
  const knockedOut = mood === "defeated";
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label={label}
      className={`text-text shrink-0 ${knockedOut ? "opacity-60" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform={knockedOut ? "rotate(-12 60 110)" : undefined}>
        <Topper look={look} />
        {/* Feet, then the body */}
        <path d="M40 104q-2 8 8 8h6M80 104q2 8-8 8h-6" />
        <ellipse cx="60" cy="72" rx="38" ry="34" className={BODY[tint]} />
        <BodyMark look={look} />
        <Face mood={mood} />
        {look === "mole" ? (
          <g strokeWidth={1.5}>
            <path d="M30 74l-12-3M30 79h-12M90 74l12-3M90 79h12" />
          </g>
        ) : null}
      </g>
      {mood === "hurt" ? (
        <g strokeWidth={2} className="text-flame">
          <path d="M14 30l8 6M10 44h10M106 30l-8 6M110 44h-10" />
        </g>
      ) : null}
      {knockedOut ? (
        <g strokeWidth={2} className="text-muted">
          <path d="M30 28v6M27 31h6M92 22v6M89 25h6" />
        </g>
      ) : null}
    </svg>
  );
}

function Face({ mood }: { mood: BossMood }) {
  if (mood === "defeated") {
    return (
      <g strokeWidth={2.5}>
        <path d="M44 62l8 8M52 62l-8 8M68 62l8 8M76 62l-8 8" />
        <path d="M50 88q10-6 20 0" />
      </g>
    );
  }
  if (mood === "hurt") {
    return (
      <g>
        <path d="M44 66l8-3-8-3M76 66l-8-3 8-3" />
        <ellipse cx="60" cy="86" rx="6" ry="5" className="fill-surface" />
      </g>
    );
  }
  return (
    <g>
      {/* Grumpy brows over round eyes */}
      <path d="M41 56l12 5M79 56l-12 5" strokeWidth={3} />
      <circle cx="48" cy="66" r="4.5" className="fill-surface" />
      <circle cx="72" cy="66" r="4.5" className="fill-surface" />
      <circle cx="49" cy="67" r="2" className="fill-current" stroke="none" />
      <circle cx="71" cy="67" r="2" className="fill-current" stroke="none" />
      {mood === "taunt" ? (
        <>
          <path d="M46 82q14 14 28 0z" className="fill-surface" />
          <path d="M52 83v3M60 84v4M68 83v3" strokeWidth={1.5} />
        </>
      ) : (
        <>
          <path d="M48 86q12-6 24 0" />
          <path d="M54 84l2 4 2-3M66 84l-2 4-2-3" strokeWidth={1.5} />
        </>
      )}
    </g>
  );
}

/** What sits on top of the boss's head. */
function Topper({ look }: { look: BossLook }) {
  switch (look) {
    case "weed":
      return (
        <g>
          <path d="M60 40c-2-10 0-20 6-26" />
          <path
            d="M62 26c8-8 18-8 24-4-6 8-16 9-24 4z"
            className="fill-success-soft"
          />
          <path
            d="M60 32c-8-7-18-7-23-3 6 7 15 8 23 3z"
            className="fill-success-soft"
          />
          <path d="M26 60l-8-4M30 46l-7-8M94 60l8-4M90 46l7-8" />
        </g>
      );
    case "worm":
      return (
        <g>
          <path d="M48 40q-6-14-14-20M72 40q6-14 14-20" />
          <circle cx="33" cy="19" r="4" className="fill-warn-soft" />
          <circle cx="87" cy="19" r="4" className="fill-warn-soft" />
        </g>
      );
    case "gut":
      return (
        <g>
          <path
            d="M44 42l-4-12 10 7M76 42l4-12-10 7"
            className="fill-surface"
          />
        </g>
      );
    case "helix":
      return (
        <g>
          <path d="M50 40c0-8 20-10 20-18s-20-10-20-18" />
          <path d="M70 40c0-8-20-10-20-18s20-10 20-18" />
          <path d="M54 32h12M54 13h12" strokeWidth={1.5} />
        </g>
      );
    case "mole":
      return (
        <g>
          <circle cx="38" cy="44" r="8" className="fill-warn-soft" />
          <circle cx="82" cy="44" r="8" className="fill-warn-soft" />
        </g>
      );
    case "golem":
      return (
        <g>
          <path d="M42 42l4-14h28l4 14" className="fill-ice-soft" />
          <circle cx="52" cy="35" r="1.5" className="fill-current" />
          <circle cx="68" cy="35" r="1.5" className="fill-current" />
        </g>
      );
    case "ring":
      return (
        <g>
          <path d="M60 8l14 8v16l-14 8-14-8V16z" className="fill-accent-soft" />
          <circle cx="60" cy="24" r="7" />
        </g>
      );
    case "overlord-bio":
    case "overlord-chem":
      return (
        <g>
          <path
            d="M38 42l-4-24 13 12 13-18 13 18 13-12-4 24z"
            className="fill-flame-core"
          />
          {look === "overlord-bio" ? (
            <path
              d="M60 30c-6-4-6-10 0-14 6 4 6 10 0 14zM60 16v14"
              strokeWidth={1.5}
            />
          ) : (
            <path d="M57 16v6l-5 8h16l-5-8v-6M55 16h10" strokeWidth={1.5} />
          )}
        </g>
      );
  }
}

/** A mark on the belly, for the looks that have one. */
function BodyMark({ look }: { look: BossLook }) {
  switch (look) {
    case "worm":
      return (
        <path
          d="M30 78q30 8 60 0M34 92q26 7 52 0"
          strokeWidth={1.5}
          className="text-muted"
        />
      );
    case "gut":
      return (
        <path
          d="M46 100q-5-5 2-7t10 2 10-2 4 5-6 3"
          strokeWidth={1.5}
          className="text-muted"
        />
      );
    case "golem":
      return (
        <g strokeWidth={1.5} className="text-muted">
          <path d="M30 60l8 6-4 8M88 88l-8-4 2-8" />
          <circle cx="40" cy="92" r="2" />
          <circle cx="82" cy="54" r="2" />
        </g>
      );
    default:
      return null;
  }
}
