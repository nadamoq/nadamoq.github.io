interface LogoProps {
  /**
   * full: the artwork as designed, with every trace and the three nodes.
   * mark: a heavier cut for small sizes (header), where the thin lines of the full logo would vanish.
   */
  variant?: 'full' | 'mark';
  /** dark: the mark recolored for a navy background (only used by the mark variant) */
  tone?: 'light' | 'dark';
  className?: string;
  /** Accessible name. Leave it out when the name is already written next to the logo. */
  title?: string;
}

// Geometry of the flowing N, taken from the original Gemini SVG (viewBox 125 105 350 295).
const MAIN_STROKE =
  'M 186 312 C 215 312, 232 250, 252 206 C 260 190, 276 190, 284 208 L 315 278 L 348 206 C 355 193, 368 192, 376 192';
const SECOND_STROKE =
  'M 212 312 C 232 312, 248 265, 268 228 L 302 302 C 309 316, 325 316, 332 301 L 368 222 C 380 198, 396 192, 426 192';
const TAIL_STROKE = 'M 168 362 C 230 362, 255 320, 276 282';
const ELBOW_STROKE = 'M 166 362 L 166 332 C 166 318, 174 312, 186 312';
const BACK_STROKE = 'M 310 245 C 335 170, 365 142, 425 142';

/** A rounded square turned 45 degrees, centered on (cx, cy). */
function Node({ cx, cy, size, className }: { cx: number; cy: number; size: number; className: string }) {
  return (
    <rect
      x={cx - size / 2}
      y={cy - size / 2}
      width={size}
      height={size}
      rx={size * 0.27}
      transform={`rotate(45 ${cx} ${cy})`}
      className={className}
    />
  );
}

/**
 * The N logo recolored for the light page: Dusty Navy for the main stroke, Muted Blue and Powder
 * Blue for the supporting traces, Royal Blue for the end node. The glow and the white strokes of
 * the original are for dark backgrounds, so they are not used here.
 */
export default function Logo({ variant = 'full', tone = 'light', className, title }: LogoProps) {
  const a11y = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true as const };

  if (variant === 'mark' && tone === 'dark') {
    return (
      <svg
        viewBox="144 166 306 218"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        focusable="false"
        {...a11y}
      >
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={TAIL_STROKE} strokeWidth={10} className="stroke-steel" />
          <path d={SECOND_STROKE} strokeWidth={9} className="stroke-royal-light" />
          <path d={MAIN_STROKE} strokeWidth={16} className="stroke-white" />
        </g>
        <Node cx={166} cy={362} size={28} className="fill-powder" />
        <Node cx={432} cy={192} size={30} className="fill-sand" />
      </svg>
    );
  }

  if (variant === 'mark') {
    return (
      <svg
        viewBox="144 166 306 218"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        focusable="false"
        {...a11y}
      >
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={TAIL_STROKE} strokeWidth={10} className="stroke-powder" />
          <path d={SECOND_STROKE} strokeWidth={9} className="stroke-steel" />
          <path d={MAIN_STROKE} strokeWidth={16} className="stroke-navy" />
        </g>
        <Node cx={166} cy={362} size={28} className="fill-steel" />
        <Node cx={432} cy={192} size={30} className="fill-royal" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="146 122 304 262"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      focusable="false"
      {...a11y}
    >
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={BACK_STROKE} strokeWidth={7} className="stroke-steel/70" />
        <path d={TAIL_STROKE} strokeWidth={7} className="stroke-powder" />
        <path d={ELBOW_STROKE} strokeWidth={6.5} className="stroke-powder" />
        <path d={SECOND_STROKE} strokeWidth={9} className="stroke-steel" />
        <path d={MAIN_STROKE} strokeWidth={11} className="stroke-navy" />
      </g>
      <Node cx={166} cy={362} size={22} className="fill-steel" />
      <Node cx={432} cy={192} size={22} className="fill-royal" />
      <Node cx={432} cy={142} size={22} className="fill-powder" />
    </svg>
  );
}
