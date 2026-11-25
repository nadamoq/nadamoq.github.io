import type { CSSProperties } from 'react';

/**
 * Decorative background for the hero, made from the theme itself: soft powder-blue halos on both
 * sides of the page, twinkling four-point glints, and small rounded diamonds that drift. The
 * diamonds are the same shape as the nodes in the logo. It all sits behind the text and the
 * character, ignores the pointer, and stops moving when the visitor prefers reduced motion.
 * Positions are percentages of the hero, laid out left to right (the same in Arabic and English).
 */

type Tone = 'royal' | 'steel' | 'powder' | 'sand';

interface Item {
  /** Position in percent of the hero */
  x: number;
  y: number;
  /** Size in px */
  size: number;
  tone: Tone;
  /** Seconds for one cycle, and a start delay */
  dur: number;
  delay: number;
  /** Hidden on small screens, to keep the phone layout calm */
  wide?: boolean;
}

const GLINTS: Item[] = [
  // Left
  { x: 5, y: 18, size: 22, tone: 'royal', dur: 3.4, delay: 0 },
  { x: 11, y: 9, size: 13, tone: 'sand', dur: 3.1, delay: 1.6 },
  { x: 3, y: 44, size: 16, tone: 'steel', dur: 4.2, delay: 0.8 },
  { x: 7, y: 63, size: 19, tone: 'powder', dur: 3.8, delay: 1.4, wide: true },
  { x: 15, y: 75, size: 14, tone: 'royal', dur: 4.6, delay: 0.3, wide: true },
  { x: 22, y: 8, size: 12, tone: 'steel', dur: 3.7, delay: 2.2, wide: true },
  // Right
  { x: 95, y: 16, size: 20, tone: 'royal', dur: 3.6, delay: 0.4 },
  { x: 89, y: 9, size: 13, tone: 'steel', dur: 3.3, delay: 1.9 },
  { x: 97, y: 46, size: 22, tone: 'sand', dur: 4.4, delay: 0.2 },
  { x: 93, y: 64, size: 16, tone: 'royal', dur: 3.9, delay: 1, wide: true },
  { x: 85, y: 76, size: 14, tone: 'steel', dur: 4.8, delay: 2.6, wide: true },
  { x: 78, y: 7, size: 12, tone: 'powder', dur: 3.5, delay: 0.9, wide: true },
];

const NODES: Item[] = [
  // Left
  { x: 9, y: 30, size: 10, tone: 'steel', dur: 6, delay: 0 },
  { x: 3, y: 26, size: 7, tone: 'sand', dur: 7.2, delay: 1.1, wide: true },
  { x: 4, y: 55, size: 9, tone: 'royal', dur: 5.6, delay: 0.5 },
  { x: 13, y: 82, size: 8, tone: 'steel', dur: 6.6, delay: 2, wide: true },
  // Right
  { x: 91, y: 34, size: 9, tone: 'royal', dur: 6.2, delay: 0.6 },
  { x: 98, y: 27, size: 7, tone: 'sand', dur: 7, delay: 0 },
  { x: 96, y: 58, size: 10, tone: 'steel', dur: 5.8, delay: 1.5, wide: true },
  { x: 87, y: 84, size: 8, tone: 'royal', dur: 6.8, delay: 0.9, wide: true },
];

const TONE_TEXT: Record<Tone, string> = {
  royal: 'text-royal',
  steel: 'text-steel',
  powder: 'text-powder',
  sand: 'text-sand',
};
const TONE_BG: Record<Tone, string> = {
  royal: 'bg-royal/70',
  steel: 'bg-steel/70',
  powder: 'bg-powder',
  sand: 'bg-sand/80',
};

function place(item: Item): CSSProperties {
  return {
    left: `${item.x}%`,
    top: `${item.y}%`,
    ['--dur' as string]: `${item.dur}s`,
    ['--delay' as string]: `${item.delay}s`,
  };
}

/** A four-point star */
function Glint({ item }: { item: Item }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={item.size}
      height={item.size}
      fill="currentColor"
      className={`hero-glint absolute ${TONE_TEXT[item.tone]} ${item.wide ? 'max-sm:hidden' : ''}`}
      style={place(item)}
    >
      <path d="M12 0C12.9 7.2 16.8 11.1 24 12C16.8 12.9 12.9 16.8 12 24C11.1 16.8 7.2 12.9 0 12C7.2 11.1 11.1 7.2 12 0Z" />
    </svg>
  );
}

/** A rounded square turned 45 degrees, like the logo's nodes. The outer span drifts, the inner one is turned. */
function Node({ item }: { item: Item }) {
  return (
    <span
      className={`hero-node absolute ${item.wide ? 'max-sm:hidden' : ''}`}
      style={{ ...place(item), width: item.size, height: item.size }}
    >
      <span className={`block h-full w-full rotate-45 rounded-[28%] ${TONE_BG[item.tone]}`} />
    </span>
  );
}

export default function HeroBackdrop() {
  return (
    // Only sides are clipped: the halos may run down past the hero's bottom edge into the process
    // section, so the glow does not stop in a straight line where the next section starts.
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-x-clip">
      {/* Halos: one on each side, behind the text. They breathe very slowly. */}
      {/* Below the wide layout the character sits under the text, and her image has an opaque
          background that would cut a halo off with a straight edge. So there the halos are smaller
          and stay up in the text area; on wide screens they sit at the far sides. */}
      <div className="hero-halo absolute -left-[16%] top-[8%] h-[300px] w-[300px] sm:h-[380px] sm:w-[380px] xl:top-[10%] xl:h-[680px] xl:w-[680px]" />
      <div
        className="hero-halo hero-halo--warm absolute -right-[16%] top-[3%] h-[260px] w-[260px] sm:h-[340px] sm:w-[340px] xl:top-[26%] xl:h-[680px] xl:w-[680px]"
        style={{ ['--delay' as string]: '4s' }}
      />

      {GLINTS.map((g) => (
        <Glint key={`g-${g.x}-${g.y}`} item={g} />
      ))}
      {NODES.map((n) => (
        <Node key={`n-${n.x}-${n.y}`} item={n} />
      ))}
    </div>
  );
}
