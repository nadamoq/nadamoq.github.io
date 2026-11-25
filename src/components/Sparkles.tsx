import type { CSSProperties } from 'react';

/**
 * A light version of the hero's backdrop for the other sections: a good handful of four-point glints that
 * twinkle softly and small rounded diamonds (the shape of the logo's nodes) that drift, kept to the
 * edges so they stay away from the text. The colors follow the section: blue, steel and hijab on a
 * light background; light blue, ice and hijab on a dark one. It ignores the pointer and stops
 * moving when the visitor prefers reduced motion.
 */

type Kind = 'glint' | 'node';

interface Item {
  /** Position in percent of the section */
  x: number;
  y: number;
  /** Size in px */
  size: number;
  kind: Kind;
  /** Which of the three colors of the palette */
  tone: 0 | 1 | 2;
  /** Seconds for one cycle, and a start delay */
  dur: number;
  delay: number;
  /** Hidden on small screens */
  wide?: boolean;
}

const BASE: Item[] = [
  { x: 5, y: 11, size: 16, kind: 'glint', tone: 0, dur: 5.4, delay: 0 },
  { x: 11, y: 29, size: 7, kind: 'node', tone: 1, dur: 7, delay: 1.2 },
  { x: 4, y: 56, size: 12, kind: 'glint', tone: 2, dur: 6.2, delay: 2.4, wide: true },
  { x: 8, y: 81, size: 8, kind: 'node', tone: 0, dur: 8, delay: 0.6 },
  { x: 94, y: 9, size: 14, kind: 'glint', tone: 1, dur: 5.8, delay: 1.6 },
  { x: 89, y: 35, size: 8, kind: 'node', tone: 2, dur: 7.4, delay: 0.3, wide: true },
  { x: 96, y: 61, size: 16, kind: 'glint', tone: 0, dur: 6.6, delay: 2.8 },
  { x: 91, y: 86, size: 7, kind: 'node', tone: 1, dur: 8.2, delay: 1.9 },
  { x: 2, y: 21, size: 11, kind: 'glint', tone: 1, dur: 6.8, delay: 0.9 },
  { x: 15, y: 46, size: 8, kind: 'node', tone: 2, dur: 7.8, delay: 2.1, wide: true },
  { x: 7, y: 69, size: 15, kind: 'glint', tone: 0, dur: 5.6, delay: 3.2 },
  { x: 93, y: 23, size: 9, kind: 'node', tone: 0, dur: 8.6, delay: 1.1 },
  { x: 85, y: 50, size: 13, kind: 'glint', tone: 2, dur: 6.1, delay: 2.2, wide: true },
  { x: 97, y: 75, size: 8, kind: 'node', tone: 2, dur: 7.2, delay: 0.5 },
  { x: 24, y: 4, size: 11, kind: 'glint', tone: 0, dur: 6.4, delay: 1.4, wide: true },
  { x: 77, y: 95, size: 12, kind: 'glint', tone: 1, dur: 5.9, delay: 2.6, wide: true },
  { x: 41, y: 97, size: 8, kind: 'node', tone: 1, dur: 7.6, delay: 0.8, wide: true },
  { x: 62, y: 3, size: 9, kind: 'node', tone: 2, dur: 8.4, delay: 1.7, wide: true },
];

const PALETTE = {
  light: ['text-royal/55', 'text-sand', 'text-steel/70'],
  dark: ['text-royal-light/80', 'text-sand', 'text-ice/70'],
} as const;

export default function Sparkles({
  tone = 'light',
  flip = false,
  count = BASE.length,
}: {
  tone?: 'light' | 'dark';
  /** Mirror left and right, so two neighbouring sections do not look the same */
  flip?: boolean;
  /** How many to show (there are eighteen) */
  count?: number;
}) {
  const palette = PALETTE[tone];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden max-md:hidden">
      {BASE.slice(0, count).map((item, i) => {
        const style: CSSProperties = {
          left: `${flip ? 100 - item.x : item.x}%`,
          top: `${item.y}%`,
          ['--dur' as string]: `${item.dur}s`,
          ['--delay' as string]: `${item.delay}s`,
        };
        const hide = item.wide ? 'max-sm:hidden' : '';
        if (item.kind === 'glint') {
          return (
            <svg
              key={i}
              viewBox="0 0 24 24"
              width={item.size}
              height={item.size}
              fill="currentColor"
              className={`sparkle-glint absolute ${palette[item.tone]} ${hide}`}
              style={style}
            >
              <path d="M12 0C12.9 7.2 16.8 11.1 24 12C16.8 12.9 12.9 16.8 12 24C11.1 16.8 7.2 12.9 0 12C7.2 11.1 11.1 7.2 12 0Z" />
            </svg>
          );
        }
        return (
          <span key={i} className={`sparkle-node absolute ${palette[item.tone]} ${hide}`} style={{ ...style, width: item.size, height: item.size }}>
            <span className="block h-full w-full rotate-45 rounded-[28%] bg-current opacity-70" />
          </span>
        );
      })}
    </div>
  );
}
