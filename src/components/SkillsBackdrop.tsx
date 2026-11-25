import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  siAlpinedotjs,
  siClaude,
  siDocker,
  siFigma,
  siFilament,
  siFirebase,
  siGit,
  siGithub,
  siGitlab,
  siGooglegemini,
  siInertia,
  siJavascript,
  siLaravel,
  siMysql,
  siPhp,
  siPostman,
  siRedis,
  siTailwindcss,
  type SimpleIcon,
} from 'simple-icons';

/** A logo from the simple-icons library, or just the name for a brand the library does not have */
type Mark = SimpleIcon | string;

interface Lane {
  /** The line's middle, from the section's height */
  middle: (h: number) => number;
  /** How far it swings above and below the middle, in px: on phones, and on wider screens */
  swing: [number, number];
  /** Where in its wave the line starts, so the three do not move in step */
  shift: number;
  color: string;
  /** Pixels per second */
  speed: number;
  /** Travels right to left */
  back?: boolean;
  marks: Mark[];
}

// The outer lines swing little, so they stay in the room above and below the card (which is how
// they show on phones). The middle one swings wide and passes behind it.
const LANES: Lane[] = [
  { middle: () => 52, swing: [14, 26], shift: 0, color: 'text-royal', speed: 34, marks: [siLaravel, 'OpenAI', siJavascript, siClaude, siPostman, siGit] },
  { middle: (h) => h / 2, swing: [150, 170], shift: 2.1, color: 'text-sand', speed: 28, back: true, marks: [siPhp, siMysql, siTailwindcss, siFilament, siAlpinedotjs, siInertia] },
  { middle: (h) => h - 54, swing: [16, 28], shift: 4.2, color: 'text-steel', speed: 38, marks: [siGithub, siGooglegemini, siGitlab, siDocker, siRedis, siFirebase, siFigma] },
];

/** How far past each side the lines run, so a logo is out of sight when it jumps back */
const OVER = 70;

/** A winding line across the section, drawn in real pixels so the logos on it are never stretched */
function wave(lane: Lane, w: number, h: number) {
  const phone = w < 640;
  const length = phone ? 330 : 620;
  const swing = lane.swing[phone ? 0 : 1];
  const y = (x: number) => lane.middle(h) + swing * Math.sin((x / length) * Math.PI * 2 + lane.shift);
  const points: string[] = [];
  for (let x = -OVER; x <= w + OVER; x += 8) points.push(`${x.toFixed(0)} ${y(x).toFixed(1)}`);
  const ordered = lane.back ? [...points].reverse() : points;
  return { d: `M ${ordered.join(' L ')}`, y };
}

function Tile({ mark }: { mark: Mark }) {
  const text = typeof mark === 'string';
  const width = text ? 66 : 46;
  return (
    <>
      <rect x={-width / 2} y={-23} width={width} height={46} rx={14} className="fill-white stroke-powder" strokeWidth={1} />
      {typeof mark === 'string' ? (
        <text textAnchor="middle" dominantBaseline="central" className="fill-ink text-[13px] font-bold">
          {mark}
        </text>
      ) : (
        <svg x={-13} y={-13} width={26} height={26} viewBox="0 0 24 24" fill={`#${mark.hex}`}>
          <path d={mark.path} />
        </svg>
      )}
    </>
  );
}

/**
 * The background of the skills section: the tools' logos float along three winding lines, with a
 * short light running along each line. It ignores the pointer. With reduced motion the logos sit
 * still on their lines. The names are in the card, so this is hidden from screen readers.
 */
export default function SkillsBackdrop() {
  const reduce = useReducedMotion();
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => setSize({ w: box.clientWidth, h: box.clientHeight }));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={boxRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {size.w > 0 && (
        <svg width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} fill="none" direction="ltr" className="block">
          {LANES.map((lane) => {
            const { d, y } = wave(lane, size.w, size.h);
            const span = size.w + OVER * 2;
            // The time one logo takes to cross; the same speed on any screen width
            const seconds = span / lane.speed;
            return (
              <g key={lane.color} className={lane.color}>
                <path d={d} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" opacity={0.28} />
                <path
                  d={d}
                  pathLength={1000}
                  stroke="currentColor"
                  strokeWidth={3}
                  strokeLinecap="round"
                  className="skill-flow"
                  style={{ ['--dur' as string]: `${(seconds / 2).toFixed(1)}s` }}
                />
                {lane.marks.map((mark, i) => {
                  const part = i / lane.marks.length;
                  const stillX = -OVER + span * (part + 0.5 / lane.marks.length);
                  return (
                    <g key={typeof mark === 'string' ? mark : mark.slug} opacity={0.9} transform={reduce ? `translate(${stillX} ${y(stillX)})` : undefined}>
                      <Tile mark={mark} />
                      {!reduce && (
                        // The key restarts the motion on the new line after a resize. A negative
                        // start spreads the logos along the line from the first moment.
                        <animateMotion key={d} path={d} dur={`${seconds.toFixed(1)}s`} begin={`${(-seconds * part).toFixed(2)}s`} repeatCount="indefinite" />
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
