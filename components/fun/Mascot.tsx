import type { MascotMood } from "@/lib/domain/today";

/** The mascot's name, used in its labels. UI copy writes it out in full. */
export const MASCOT_NAME = "Papatya";

const LABELS: Record<MascotMood, string> = {
  glowing: `${MASCOT_NAME} the daisy, beaming in the sun`,
  sleepy: `${MASCOT_NAME} the daisy, a little sleepy`,
  blanket: `${MASCOT_NAME} the daisy, cosy under a blanket`,
  party: `${MASCOT_NAME} the daisy, wearing a party hat`,
};

/** Ten petals around the flower's face, every 36 degrees. */
const PETALS = Array.from({ length: 10 }, (_, i) => i * 36);

/**
 * Papatya, the app's pastel daisy mascot (PLAN 3.7), in line art. Colors come
 * from the theme tokens, so the petals follow the accent and dark mode.
 */
export function Mascot({
  mood,
  size = 96,
}: {
  mood: MascotMood;
  size?: number;
}) {
  const bright = mood === "glowing" || mood === "party";
  const eyesClosed = mood === "sleepy";
  // A sleepy daisy lets its head droop a little.
  const head = eyesClosed ? "rotate(-14 60 52)" : undefined;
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
      {bright ? (
        <circle
          cx="60"
          cy="52"
          r="40"
          className="fill-accent-soft"
          stroke="none"
        />
      ) : null}
      {/* Stem and leaves */}
      <path d="M60 80c-2 12 0 24 2 36" />
      <path
        d="M61 104c-10-10-22-10-28-6 6 8 18 10 28 6z"
        className="fill-success-soft"
      />
      <path
        d="M61 96c8-9 19-10 25-6-5 8-16 10-25 6z"
        className="fill-success-soft"
      />
      <g transform={head}>
        {/* Petals, then the face in the middle */}
        {PETALS.map((angle) => (
          <ellipse
            key={angle}
            cx="60"
            cy="30"
            rx="7"
            ry="11"
            transform={`rotate(${angle} 60 52)`}
            className="fill-surface"
          />
        ))}
        <circle cx="60" cy="52" r="14" className="fill-flame-core" />
        {eyesClosed ? (
          <>
            <path d="M51 50q3 3 6 0" />
            <path d="M63 50q3 3 6 0" />
          </>
        ) : (
          <>
            <circle cx="54" cy="49" r="2" className="fill-current" />
            <circle cx="66" cy="49" r="2" className="fill-current" />
          </>
        )}
        <path d={eyesClosed ? "M57 57h6" : "M55 56q5 4 10 0"} />
      </g>
      {mood === "sleepy" ? (
        <g strokeWidth={2.5}>
          <path d="M90 26h7l-7 8h7" />
          <path d="M102 12h5l-5 6h5" />
        </g>
      ) : null}
      {mood === "blanket" ? (
        <>
          <path
            d="M32 68q28 6 56 0q8 16 10 32q-38 10-76 0q2-16 10-32z"
            className="fill-accent-soft"
          />
          <path d="M44 82l-4 16M76 82l4 16" strokeWidth={2} />
        </>
      ) : null}
      {mood === "party" ? (
        <>
          <path d="M47 25l13-20 13 20z" className="fill-accent-soft" />
          <circle cx="60" cy="5" r="3.5" className="fill-accent" />
          <circle
            cx="14"
            cy="34"
            r="2.5"
            className="fill-accent"
            stroke="none"
          />
          <circle
            cx="106"
            cy="40"
            r="2.5"
            className="fill-accent"
            stroke="none"
          />
          <circle cx="98" cy="12" r="2" className="fill-accent" stroke="none" />
          <circle cx="22" cy="12" r="2" className="fill-flame" stroke="none" />
        </>
      ) : null}
    </svg>
  );
}
