interface BulbIconProps {
  lit: boolean;
  /** The lines and the base take the text color (currentColor) */
  className?: string;
}

/** The light bulb of the story: the same drawing as the bulb cursor, off or lit. */
export default function BulbIcon({ lit, className }: BulbIconProps) {
  const ease = '0.4s ease';
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      aria-hidden="true"
      focusable="false"
      style={{
        overflow: 'visible',
        filter: lit ? 'drop-shadow(0 0 5px rgb(253 230 138 / 0.85))' : 'none',
        transition: `filter ${ease}`,
      }}
    >
      <path
        d="M16 3a9 9 0 0 0-5.2 16.3c.8.6 1.2 1.4 1.2 2.3V22h8v-.4c0-.9.4-1.7 1.2-2.3A9 9 0 0 0 16 3z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        style={{
          fill: lit ? '#fde68a' : 'rgba(253, 230, 138, 0.08)',
          strokeOpacity: lit ? 1 : 0.6,
          transition: `fill ${ease}, stroke-opacity ${ease}`,
        }}
      />
      <path
        d="M13.6 13.4 16 16 18.4 13.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ opacity: lit ? 1 : 0.5, transition: `opacity ${ease}` }}
      />
      <rect x="12" y="23" width="8" height="2" rx="1" fill="currentColor" opacity="0.7" />
      <rect x="12.6" y="26" width="6.8" height="2.4" rx="1.2" fill="currentColor" />
    </svg>
  );
}
