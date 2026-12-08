/**
 * Papatya's mark: Lumi the firefly in line art, with a glowing tail in the
 * accent color. Decorative, so it is hidden from screen readers.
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
      <circle cx="16" cy="21" r="8" className="fill-accent-soft" />
      <circle cx="16" cy="21" r="4.5" className="fill-accent" />
      <g className="stroke-text">
        <path d="M12.5 13.5C9 10.5 5.5 11.5 5.5 14s3.5 3.5 7.5 1.5" />
        <path d="M19.5 13.5c3.5-3 7-2 7 .5s-3.5 3.5-7.5 1.5" />
        <circle cx="16" cy="11" r="3.5" />
        <path d="M14.5 7.75 13 4.5M17.5 7.75 19 4.5" />
      </g>
    </svg>
  );
}
