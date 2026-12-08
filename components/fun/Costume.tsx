import type { CostumeId } from "@/lib/domain/bloom";

/**
 * Papatya's silly costumes (PLAN 3.12), drawn in the mascot's 120 × 120
 * line-art space. The face is centred at (60, 52); hats sit on top of the
 * petals. Colors come only from theme tokens.
 */
export function Costume({ id }: { id: CostumeId }) {
  switch (id) {
    case "cone":
      return (
        <g>
          <path d="M49 22 60 2l11 20z" className="fill-flame" />
          <path d="M53.5 14h13M51 18.5h18" className="stroke-surface" />
          <path d="M44 22h32v4H44z" className="fill-flame" />
        </g>
      );
    case "moustache":
      return (
        <path
          d="M60 56c-3-3-8-3-10 1-1 2-4 2-5 0 1 4 7 5 10 2 2-1 4-2 5-3zm0 0c3-3 8-3 10 1 1 2 4 2 5 0-1 4-7 5-10 2-2-1-4-2-5-3z"
          className="fill-current"
          strokeWidth={1.5}
        />
      );
    case "clown-nose":
      return <circle cx="60" cy="53" r="4.5" className="fill-danger" />;
    case "nerd-glasses":
      return (
        <g strokeWidth={2.5}>
          <rect
            x="46"
            y="44"
            width="11"
            height="10"
            rx="2"
            className="fill-surface/40"
          />
          <rect
            x="63"
            y="44"
            width="11"
            height="10"
            rx="2"
            className="fill-surface/40"
          />
          <path d="M57 48h6M46 47l-6-2M74 47l6-2" />
          <rect
            x="57.5"
            y="45.5"
            width="5"
            height="5"
            rx="1"
            className="fill-surface"
            strokeWidth={1.5}
          />
        </g>
      );
    case "unibrow":
      return <path d="M49 44q11-6 22 0" strokeWidth={4.5} />;
    case "propeller":
      return (
        <g>
          <path d="M45 30q15-18 30 0z" className="fill-accent" />
          <path d="M60 17V9" />
          <ellipse cx="52" cy="8" rx="8" ry="2.5" className="fill-ice-soft" />
          <ellipse cx="68" cy="8" rx="8" ry="2.5" className="fill-flame-core" />
        </g>
      );
    case "sock":
      return (
        <g>
          <path
            d="M52 24V8q0-4 4-4h8q4 0 4 4v8h9q5 0 5 5t-5 5H68l-2-2z"
            className="fill-surface"
          />
          <path
            d="M52 10h16M52 15h16"
            className="stroke-danger"
            strokeWidth={2}
          />
        </g>
      );
    case "bucket":
      return (
        <g>
          <path d="M43 26 48 4h24l5 22z" className="fill-ice-soft" />
          <path d="M48 4q12-8 24 0" fill="none" />
          <path d="M45 18h30" strokeWidth={2} />
        </g>
      );
    case "tinfoil":
      return (
        <path
          d="M45 26l4-9 3 4 3-13 4 7 3-13 4 12 4-5 2 9 3-2 2 10z"
          className="fill-surface-sunken"
        />
      );
    case "dunce":
      return (
        <g>
          <path d="M47 24 60 0l13 24z" className="fill-surface" />
          <text
            x="60"
            y="20"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            className="fill-current"
            stroke="none"
          >
            D
          </text>
        </g>
      );
  }
}
