import { useEffect, useRef } from 'react';

/**
 * The logo on the laptop lid, drawn on a fixed layer so it can leave the laptop. As the visitor
 * scrolls it goes through three stages, all computed from the scroll position alone (so scrolling
 * back plays it in reverse):
 *
 *   1. It stays on the lid, spins on its own center and shrinks until it is a small royal dot.
 *      This happens right away, in the first fifth of a screen of scrolling.
 *   2. The dot lets go of the page and flies quickly, leaving a short trail, to the edge of the
 *      screen level with the header (the right edge in Arabic). That is the top of the timeline
 *      of the process section, so it waits there.
 *   3. As the process section rises, a line drops from the dot down the edge to meet the top of
 *      the section's timeline. When the section pins, the dot is exactly on the timeline's own dot
 *      and fades out; from there the timeline's dot walks down the line with the scroll.
 *
 * It is built to be cheap: one scroll listener (one frame at a time), a handful of attribute
 * writes, no React re-render, no layout reads while scrolling (positions are measured once, and
 * again on resize).
 *
 * It finds its places through data attributes: data-flow-anchor (where the logo sits on the lid,
 * in App), data-flow-stage and data-flow-line (the pinned stage and its timeline, in Process).
 */

// The "mark" cut of the logo, same geometry as Logo.tsx (viewBox 144 166 306 218)
const VB_W = 306;
const CX = 297; // center of the logo
const CY = 275;

const MAIN_STROKE =
  'M 186 312 C 215 312, 232 250, 252 206 C 260 190, 276 190, 284 208 L 315 278 L 348 206 C 355 193, 368 192, 376 192';
const SECOND_STROKE =
  'M 212 312 C 232 312, 248 265, 268 228 L 302 302 C 309 316, 325 316, 332 301 L 368 222 C 380 198, 396 192, 426 192';
const TAIL_STROKE = 'M 168 362 C 230 362, 255 320, 276 282';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Radius of the dot, in pixels: the same as the timeline's dot (h-2.5 w-2.5) */
const DOT_R = 5;
/** Turns the logo makes while it shrinks */
const SPIN_DEG = 540;
/** How much of the swoop the trail covers (0 to 1) */
const TRAIL = 0.35;
const TRAIL_POINTS = 14;

interface Geometry {
  /** Center of the logo on the lid: x on screen, y on the page */
  ax: number;
  ay: number;
  aw: number;
  /** Page position where the process section starts (it pins to the screen from there) */
  sTop: number;
  vh: number;
  /** Top of the timeline once the section is pinned, on screen */
  tx: number;
  ty: number;
  hasLine: boolean;
}

export default function LogoFlow() {
  const svgRef = useRef<SVGSVGElement>(null);
  const logoRef = useRef<SVGGElement>(null);
  const haloRef = useRef<SVGCircleElement>(null);
  const coreRef = useRef<SVGCircleElement>(null);
  const trailRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const logo = logoRef.current;
    const halo = haloRef.current;
    const core = coreRef.current;
    const trail = trailRef.current;
    if (!svg || !logo || !halo || !core || !trail) return;

    let geo: Geometry | null = null;
    let frame = 0;

    const measure = () => {
      const anchor = document.querySelector('[data-flow-anchor]');
      if (!anchor) {
        geo = null;
        return;
      }
      const sy = window.scrollY;
      const a = anchor.getBoundingClientRect();
      const section = document.getElementById('process');
      const stage = document.querySelector('[data-flow-stage]');
      const line = document.querySelector('[data-flow-line]');
      let tx = 0;
      let ty = 0;
      if (stage && line) {
        const l = line.getBoundingClientRect();
        const st = stage.getBoundingClientRect();
        tx = l.left + l.width / 2;
        // Measured from the top of the stage, which is the top of the screen once it is pinned
        ty = l.top - st.top;
      }
      geo = {
        ax: a.left + a.width / 2,
        ay: a.top + a.height / 2 + sy,
        aw: a.width,
        sTop: section ? section.getBoundingClientRect().top + sy : window.innerHeight,
        vh: window.innerHeight,
        tx,
        ty,
        hasLine: !!(stage && line),
      };
    };

    const update = () => {
      frame = 0;
      if (!geo) return;
      const { ax, ay, aw, sTop, vh, tx, ty, hasLine } = geo;
      const s = window.scrollY;

      const k = aw / VB_W; // logo size on screen
      const s1 = 0.18 * vh; // by here the logo has become a dot
      const s2 = 0.34 * vh; // by here the dot has flown to the edge of the screen, level with the header
      const m = ease(clamp01(s / s1)); // 0 = logo, 1 = dot
      const w = hasLine ? ease(clamp01((s - s1) / (s2 - s1))) : 0; // 0 = at the lid, 1 = at the timeline's top

      // Where the dot is. It rides the lid until s1, then makes a quick arc from where the lid was
      // at s1 to the top of the timeline (the pinned position, beside the header), and stays there.
      const sx = ax;
      const sy = ay - s1;
      const cx = lerp(sx, tx, 0.6);
      const cy = Math.min(sy, ty) - 0.08 * vh;
      const point = (t: number): [number, number] => {
        const u = 1 - t;
        return [u * u * sx + 2 * u * t * cx + t * t * tx, u * u * sy + 2 * u * t * cy + t * t * ty];
      };
      const [dx, dy] = s <= s1 || !hasLine ? [ax, ay - s] : point(w);

      // Stage 1: the logo spins on its center and shrinks away while the dot fades in
      const spin = SPIN_DEG * m;
      const scale = k * lerp(1, 0.1, m);
      logo.setAttribute('transform', `translate(${dx} ${dy}) rotate(${spin}) scale(${scale}) translate(${-CX} ${-CY})`);
      logo.setAttribute('opacity', String(lerp(0.9, 1, m) * (1 - clamp01((m - 0.45) / 0.45))));

      const dotIn = clamp01((m - 0.4) / 0.5);
      core.setAttribute('cx', String(dx));
      core.setAttribute('cy', String(dy));
      core.setAttribute('r', String(DOT_R * dotIn));
      halo.setAttribute('cx', String(dx));
      halo.setAttribute('cy', String(dy));
      halo.setAttribute('r', String(DOT_R * 2 * dotIn));

      // Stage 2: a short trail behind the dot while it swoops; it shortens to nothing on arrival
      let d = '';
      if (hasLine && s > s1) {
        const from = lerp(Math.max(0, w - TRAIL), w, clamp01((w - 0.85) / 0.15));
        for (let i = 0; i <= TRAIL_POINTS; i++) {
          const [x, y] = point(lerp(from, w, i / TRAIL_POINTS));
          d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
        }
      }
      // Then a line drops from the dot straight down the edge to meet the top of the timeline,
      // which is still rising up the screen with the process section; it closes as they meet.
      if (hasLine && s > s2 && s < sTop) {
        const g = ease(clamp01((s - s2) / (0.14 * vh)));
        const bottom = Math.min(vh, ty + (sTop - s) * g);
        d += `M${tx.toFixed(1)} ${ty.toFixed(1)}L${tx.toFixed(1)} ${bottom.toFixed(1)}`;
      }
      trail.setAttribute('d', d);

      // Stage 3: hand over to the timeline's own dot once the section is pinned
      const fadeStart = hasLine ? sTop : s1 + 0.25 * vh;
      const out = 1 - clamp01((s - fadeStart) / (0.02 * vh));
      svg.style.opacity = String(out);
      svg.style.visibility = out <= 0.001 ? 'hidden' : 'visible';
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const remeasure = () => {
      measure();
      schedule();
    };

    remeasure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', remeasure);
    // Fonts and images can move things after the first measure; observe the page and the anchor
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.documentElement);
    const anchor = document.querySelector('[data-flow-anchor]');
    if (anchor) ro.observe(anchor);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', remeasure);
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full overflow-visible"
      style={{ visibility: 'hidden' }}
    >
      <path
        ref={trailRef}
        fill="none"
        stroke="#4169e1"
        strokeOpacity={0.45}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g ref={logoRef} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={TAIL_STROKE} stroke="#afc8d9" strokeWidth={10} />
        <path d={SECOND_STROKE} stroke="#7897ae" strokeWidth={9} />
        <path d={MAIN_STROKE} stroke="#15236b" strokeWidth={16} />
        <rect x={152} y={348} width={28} height={28} rx={7.5} fill="#7897ae" stroke="none" transform="rotate(45 166 362)" />
        <rect x={417} y={177} width={30} height={30} rx={8} fill="#4169e1" stroke="none" transform="rotate(45 432 192)" />
      </g>
      <circle ref={haloRef} r={0} fill="#4169e1" fillOpacity={0.18} />
      <circle ref={coreRef} r={0} fill="#4169e1" />
    </svg>
  );
}
