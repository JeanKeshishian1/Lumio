import {
  DEFAULT_BLOOM,
  type BloomStage,
  type CostumeId,
} from "@/lib/domain/bloom";
import type { MascotMood } from "@/lib/domain/today";

import { Costume } from "./Costume";

/** The mascot's name, used in its labels. UI copy writes it out in full. */
export const MASCOT_NAME = "Papatya";

const LABELS: Record<MascotMood, string> = {
  glowing: `${MASCOT_NAME} the daisy, beaming in the sun`,
  sleepy: `${MASCOT_NAME} the daisy, a little sleepy`,
  blanket: `${MASCOT_NAME} the daisy, cosy under a blanket`,
  party: `${MASCOT_NAME} the daisy, wearing a party hat`,
  wilting: `${MASCOT_NAME} the daisy, wilting and sulking`,
  cool: `${MASCOT_NAME} the daisy, wearing sunglasses after a perfect quiz`,
  asleep: `${MASCOT_NAME} the daisy, fast asleep in a nightcap`,
  dizzy: `${MASCOT_NAME} the daisy, dizzy with spinning eyes`,
};

/** Petal angles, evenly spread around the face. */
function petalAngles(count: number, offset = 0): number[] {
  return Array.from({ length: count }, (_, i) => offset + (i * 360) / count);
}

/**
 * Papatya, the app's pastel daisy mascot (PLAN 3.7), in line art. Colors come
 * from the theme tokens, so the petals follow the accent and dark mode. It
 * blooms with the learner's level and can wear a silly costume (PLAN 3.12).
 */
export function Mascot({
  mood,
  size = 96,
  bloom = DEFAULT_BLOOM,
  costume,
}: {
  mood: MascotMood;
  size?: number;
  bloom?: BloomStage;
  costume?: CostumeId;
}) {
  // Each petal's centre, so its inner end tucks under the face.
  const petalCenter = 52 - 11 - bloom.petalLength;
  const bright = mood === "glowing" || mood === "party" || mood === "cool";
  const asleep = mood === "asleep";
  const eyesClosed = mood === "sleepy" || asleep;
  const wilting = mood === "wilting";
  const cool = mood === "cool";
  const dizzy = mood === "dizzy";
  // A sleepy daisy lets its head droop a little, an asleep one more; a
  // wilting one hangs it.
  const head = asleep
    ? "rotate(-24 60 52)"
    : eyesClosed
      ? "rotate(-14 60 52)"
      : wilting
        ? "rotate(34 60 86)"
        : undefined;
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label={`${LABELS[mood]}${costume ? ", in a silly costume" : ""}`}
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
      <path d={wilting ? "M66 84c-4 12-4 22-4 32" : "M60 80c-2 12 0 24 2 36"} />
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
        {bloom.innerRing
          ? petalAngles(bloom.petals, 180 / bloom.petals).map((angle) => (
              <ellipse
                key={`inner-${angle}`}
                cx="60"
                cy={petalCenter + 3}
                rx="5"
                ry={bloom.petalLength - 2}
                transform={`rotate(${angle} 60 52)`}
                className="fill-accent-soft"
                strokeWidth={2}
              />
            ))
          : null}
        {petalAngles(bloom.petals).map((angle) => (
          <ellipse
            key={angle}
            cx="60"
            cy={petalCenter}
            rx={bloom.petals > 10 ? 6 : 7}
            ry={bloom.petalLength}
            transform={`rotate(${angle} 60 52)`}
            className="fill-surface"
          />
        ))}
        <circle cx="60" cy="52" r="14" className="fill-flame-core" />
        {dizzy ? (
          <>
            {/* Spiral eyes. */}
            <path
              d="M54 49m-1 0a1 1 0 1 1 2 0a2.5 2.5 0 1 1-5 0a3.5 3.5 0 1 1 7 0"
              strokeWidth={1.6}
            />
            <path
              d="M66 49m-1 0a1 1 0 1 1 2 0a2.5 2.5 0 1 1-5 0a3.5 3.5 0 1 1 7 0"
              strokeWidth={1.6}
            />
          </>
        ) : cool ? (
          <>
            {/* Sunglasses: two dark lenses and a bridge. */}
            <path
              d="M46 45h12v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z"
              className="fill-current"
              strokeWidth={2}
            />
            <path
              d="M62 45h12v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z"
              className="fill-current"
              strokeWidth={2}
            />
            <path d="M58 46h4" strokeWidth={2} />
          </>
        ) : eyesClosed ? (
          <>
            <path d="M51 50q3 3 6 0" />
            <path d="M63 50q3 3 6 0" />
          </>
        ) : wilting ? (
          <>
            <path d="M50 45l6 2M70 45l-6 2" strokeWidth={2} />
            <circle cx="54" cy="50" r="2" className="fill-current" />
            <circle cx="66" cy="50" r="2" className="fill-current" />
          </>
        ) : (
          <>
            <circle cx="54" cy="49" r="2" className="fill-current" />
            <circle cx="66" cy="49" r="2" className="fill-current" />
          </>
        )}
        <path
          d={
            asleep
              ? "M58 57q2 2 4 0"
              : eyesClosed
                ? "M57 57h6"
                : wilting
                  ? "M55 59q5-4 10 0"
                  : cool
                    ? "M54 57q6 4 12-1"
                    : dizzy
                      ? "M53 58q2-2 4 0t4 0t4 0t4 0"
                      : "M55 56q5 4 10 0"
          }
        />
        {costume ? <Costume id={costume} /> : null}
        {asleep ? (
          <>
            {/* A floppy nightcap with a bobble. */}
            <path
              d="M45 41q15-7 30 0l20-22q-30-6-50 22z"
              className="fill-accent-soft"
            />
            <circle cx="96" cy="18" r="4.5" className="fill-surface" />
          </>
        ) : null}
      </g>
      {bloom.sparkles ? (
        <g strokeWidth={2} className="text-flame">
          <path d="M14 58v8M10 62h8" />
          <path d="M104 64v8M100 68h8" />
          <path d="M100 22v6M97 25h6" />
        </g>
      ) : null}
      {wilting ? (
        <>
          {/* A petal that fell off, and a sulky drop. */}
          <ellipse
            cx="98"
            cy="112"
            rx="4"
            ry="8"
            transform="rotate(70 98 112)"
            className="fill-surface"
            strokeWidth={2}
          />
          <path
            d="M86 70q-3 5 0 7q3-2 0-7z"
            className="fill-accent-soft"
            strokeWidth={2}
          />
        </>
      ) : null}
      {dizzy ? (
        <g strokeWidth={2} className="text-flame">
          {/* Stars circling the head. */}
          <path
            d="M22 18l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z"
            className="fill-flame-core"
          />
          <path
            d="M96 10l1.5 3 3 .5-2 2 .5 3-3-1.5-3 1.5.5-3-2-2 3-.5z"
            className="fill-flame-core"
          />
          <path
            d="M104 50l1.5 3 3 .5-2 2 .5 3-3-1.5-3 1.5.5-3-2-2 3-.5z"
            className="fill-flame-core"
          />
        </g>
      ) : null}
      {asleep ? (
        <g strokeWidth={3}>
          <path d="M96 44h9l-9 10h9" />
          <path d="M104 26h7l-7 8h7" strokeWidth={2.5} />
          <path d="M108 6h5l-5 6h5" strokeWidth={2} />
        </g>
      ) : null}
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
