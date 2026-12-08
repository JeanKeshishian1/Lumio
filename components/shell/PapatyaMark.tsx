/**
 * Papatya's mark: a line-art daisy whose petals sit on a soft accent disc,
 * with a butter-yellow center. Decorative, so it is hidden from screen readers.
 */
export function PapatyaMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="16" cy="16" r="14" className="fill-accent-soft" />
      <g className="stroke-text">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <ellipse
            key={angle}
            cx="16"
            cy="8.5"
            rx="3"
            ry="5"
            transform={`rotate(${angle} 16 16)`}
            className="fill-surface"
          />
        ))}
        <circle cx="16" cy="16" r="4.5" className="fill-flame-core" />
      </g>
    </svg>
  );
}
