import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ArrowDown, Check, Database, Lightbulb, PenTool, Rocket, type LucideIcon } from 'lucide-react';
import Hl from './Hl';
import Sparkles from './Sparkles';
import { useLanguage, type ProcessCopy } from '../i18n';

/** The stages follow the usual software life cycle: requirements, planning, design, build and test. */
const STEP_ICONS: LucideIcon[] = [Lightbulb, Database, PenTool, Rocket];
const STEPS = 4;
/** File names shown on the tabs of the demo window, one per step */
const TABS = ['idea.md', 'data.sql', 'ui.svg', 'tests.php'];

type Progress = MotionValue<number>;

/**
 * Scroll ranges (of the pinned section, 0 to 1) in which step i is on screen: [fades in starts,
 * fully in, starts leaving, gone]. Neighbouring steps overlap a little so they cross-fade. The
 * first step is fully in from the start and the last stays to the end.
 */
function windowFor(i: number): number[] {
  const share = 1 / STEPS;
  // Scroll ranges must stay inside 0..1 (the browser's scroll timeline rejects anything else), so
  // the first step starts at 0 and the last one holds until 1.
  return [
    i === 0 ? 0 : i * share - 0.06,
    i === 0 ? 0 : i * share + 0.04,
    i === STEPS - 1 ? 1 : (i + 1) * share - 0.04,
    i === STEPS - 1 ? 1 : (i + 1) * share + 0.06,
  ];
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Output values for windowFor(i): [before, in, in, after]. The first step has no "before" and the
 * last no "after" (they would sit on the same scroll offset as the "in" value and win), so those
 * edges use the "in" value instead.
 */
function edges<T>(i: number, before: T, mid: T, after: T): T[] {
  return [i === 0 ? mid : before, mid, mid, i === STEPS - 1 ? mid : after];
}

/** Cross-fades its content in and out over the scroll window of one step. */
function Layer({
  p,
  i,
  lift = 0,
  blur = false,
  scale = false,
  className,
  children,
}: {
  p: Progress;
  i: number;
  lift?: number;
  blur?: boolean;
  scale?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const w = windowFor(i);
  const opacity = useTransform(p, w, edges(i, 0, 1, 0));
  const y = useTransform(p, w, edges(i, lift, 0, -lift));
  const s = useTransform(p, w, edges(i, 0.96, 1, 1.02));
  const b = useTransform(p, w, edges(i, 8, 0, 8));
  const filter = useTransform(b, (v) => (v < 0.05 ? 'none' : `blur(${v}px)`));
  return (
    <motion.div
      style={{
        opacity,
        y: lift ? y : undefined,
        scale: scale ? s : undefined,
        filter: blur ? filter : undefined,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ step 1: the idea */

function IdeaArt({ p }: { p: Progress }) {
  const bulb = useTransform(p, [0, 0.1], [0.12, 1]);
  const base = useTransform(p, [0.06, 0.14], [0, 1]);
  const rays = useTransform(p, [0.1, 0.22], [0, 1]);
  const glow = useTransform(p, [0.04, 0.2], [0, 1]);
  return (
    <div className="absolute inset-0">
      <motion.div
        aria-hidden="true"
        style={{ opacity: glow }}
        className="absolute left-1/2 top-1/2 h-[62%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(65,105,225,0.22),transparent)]"
      />
      <svg
        viewBox="0 0 400 280"
        className="absolute inset-0 h-full w-full"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <motion.path
          d="M172 160 C150 142 148 100 176 80 C192 68 208 68 224 80 C252 100 250 142 228 160 L228 178 L172 178 Z"
          style={{ pathLength: bulb }}
          className="stroke-navy"
          strokeWidth={3.5}
        />
        <motion.path
          d="M178 194 H222 M186 208 H214"
          style={{ pathLength: base }}
          className="stroke-steel"
          strokeWidth={3.5}
        />
        <motion.path
          d="M200 42 V26 M150 60 L139 48 M250 60 L261 48 M128 112 H110 M272 112 H290"
          style={{ pathLength: rays }}
          className="stroke-royal"
          strokeWidth={3.5}
        />
        {/* the spark inside the bulb */}
        <motion.path
          d="M200 112 V140 M186 126 H214"
          style={{ pathLength: rays }}
          className="stroke-royal"
          strokeWidth={3}
        />
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ step 2: the plan */

const TABLES = [
  { name: 'users', x: 30, y: 30, fields: ['id', 'email'] },
  { name: 'projects', x: 250, y: 30, fields: ['id', 'user_id'] },
  { name: 'tasks', x: 140, y: 160, fields: ['id', 'project_id'] },
];

function Table({
  q,
  k,
  name,
  x,
  y,
  fields,
}: {
  q: Progress;
  k: number;
  name: string;
  x: number;
  y: number;
  fields: string[];
}) {
  const range = [k * 0.18, k * 0.18 + 0.2];
  const opacity = useTransform(q, range, [0, 1]);
  const dy = useTransform(q, range, [14, 0]);
  return (
    <motion.g style={{ opacity, y: dy }}>
      <rect x={x} y={y} width={120} height={84} rx={14} className="fill-white stroke-powder" strokeWidth={1.5} />
      <rect x={x} y={y} width={120} height={26} rx={14} className="fill-ice" />
      <rect x={x} y={y + 12} width={120} height={14} className="fill-ice" />
      <text x={x + 14} y={y + 17.5} className="font-mono-tabular fill-navy text-[11px] font-bold">
        {name}
      </text>
      {fields.map((f, j) => (
        <text key={f} x={x + 14} y={y + 46 + j * 18} className="font-mono-tabular fill-muted text-[10px]">
          {f}
        </text>
      ))}
    </motion.g>
  );
}

function PlanArt({ p }: { p: Progress }) {
  // q: 0 to 1 across the plan step's own stretch of the scroll (it finishes before the step leaves)
  const q = useTransform(p, [0.22, 0.46], [0, 1]);
  const l1 = useTransform(q, [0.4, 0.6], [0, 1]);
  const l2 = useTransform(q, [0.55, 0.75], [0, 1]);
  const l3 = useTransform(q, [0.7, 0.9], [0, 1]);
  const endpoint = useTransform(q, [0.85, 1], [0, 1]);
  return (
    <div className="absolute inset-0">
      <svg viewBox="0 0 400 280" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
        <g strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="stroke-royal">
          <motion.path d="M150 72 H250" style={{ pathLength: l1 }} />
          <motion.path d="M310 114 V137 H230 V160" style={{ pathLength: l2 }} />
          <motion.path d="M90 114 V137 H170 V160" style={{ pathLength: l3 }} />
        </g>
        {TABLES.map((t, k) => (
          <Table key={t.name} q={q} k={k} {...t} />
        ))}
      </svg>
      <motion.span
        style={{ opacity: endpoint }}
        className="font-mono-tabular absolute bottom-[7%] right-[6%] rounded-full border border-powder bg-white px-3 py-1.5 text-[11px] font-medium text-navy shadow-[0_6px_16px_rgba(213,168,141,0.24)] sm:text-xs"
      >
        <span className="text-royal">GET</span> /api/projects
      </motion.span>
    </div>
  );
}

/* ------------------------------------------------------------------ step 3: the design */

/** One block of the wireframe: fades in and settles upward when the scroll reaches `from`. */
function DesignBlock({
  p,
  from,
  className,
  children,
}: {
  p: Progress;
  from: number;
  className: string;
  children?: ReactNode;
}) {
  const opacity = useTransform(p, [from, from + 0.05], [0, 1]);
  const y = useTransform(p, [from, from + 0.05], [10, 0]);
  return (
    <motion.div style={{ opacity, y }} className={className}>
      {children}
    </motion.div>
  );
}

/** The theme colors, as the swatches of a small style guide. */
const SWATCHES = ['bg-navy', 'bg-steel', 'bg-powder', 'bg-royal'];

function Swatch({ p, k, tone }: { p: Progress; k: number; tone: string }) {
  const start = 0.64 + k * 0.012;
  const opacity = useTransform(p, [start, start + 0.03], [0, 1]);
  const scale = useTransform(p, [start, start + 0.03], [0.4, 1]);
  return <motion.span style={{ opacity, scale }} className={`h-5 w-5 rounded-full sm:h-6 sm:w-6 ${tone}`} />;
}

function DesignArt({ p }: { p: Progress }) {
  return (
    <div className="absolute inset-0 flex flex-col gap-3 p-4 sm:p-5">
      {/* A page wireframe that builds up block by block: header, hero, three cards */}
      <DesignBlock
        p={p}
        from={0.46}
        className="flex h-[13%] shrink-0 items-center justify-between rounded-xl border border-powder bg-white px-3"
      >
        <span className="h-2 w-12 rounded-full bg-navy/70" />
        <span className="flex gap-2">
          <span className="h-2 w-8 rounded-full bg-powder" />
          <span className="h-2 w-8 rounded-full bg-powder" />
        </span>
      </DesignBlock>
      <DesignBlock
        p={p}
        from={0.5}
        className="flex flex-[1.5] flex-col justify-center gap-2 rounded-xl bg-ice px-4"
      >
        <span className="h-2.5 w-3/5 rounded-full bg-navy/70" />
        <span className="h-2 w-2/5 rounded-full bg-steel/60" />
        <span className="mt-1 h-5 w-20 rounded-full bg-royal" />
      </DesignBlock>
      <div className="grid flex-1 grid-cols-3 gap-3">
        {[0, 1, 2].map((k) => (
          <DesignBlock
            key={k}
            p={p}
            from={0.55 + k * 0.04}
            className="rounded-xl border border-powder bg-white p-2.5"
          >
            <span className="block h-2 w-3/4 rounded-full bg-navy/60" />
            <span className="mt-2 block h-1.5 w-1/2 rounded-full bg-powder" />
          </DesignBlock>
        ))}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {SWATCHES.map((tone, k) => (
          <Swatch key={tone} p={p} k={k} tone={tone} />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ step 4: build and test */

const TERMINAL_LINES = [
  { text: '$ php artisan test', tone: 'text-muted' },
  { text: '✓ auth flow', tone: 'text-navy' },
  { text: '✓ projects api', tone: 'text-navy' },
  { text: '✓ database migrations', tone: 'text-navy' },
  { text: 'Tests: 12 passed', tone: 'font-bold text-royal' },
];

function TerminalLine({ p, k, text, tone }: { p: Progress; k: number; text: string; tone: string }) {
  const start = 0.77 + k * 0.04;
  const opacity = useTransform(p, [start, start + 0.03], [0, 1]);
  const x = useTransform(p, [start, start + 0.03], [-10, 0]);
  return (
    <motion.p style={{ opacity, x }} className={tone}>
      {text}
    </motion.p>
  );
}

function BuildArt({ p }: { p: Progress }) {
  const bar = useTransform(p, [0.78, 0.96], [0, 1]);
  const live = useTransform(p, [0.95, 0.99], [0, 1]);
  return (
    <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-6">
      <div className="font-mono-tabular text-[12px] leading-7 sm:text-[13px]">
        {TERMINAL_LINES.map((l, k) => (
          <TerminalLine key={l.text} p={p} k={k} {...l} />
        ))}
      </div>
      <div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-ice">
          <motion.div style={{ scaleX: bar }} className="h-full origin-left rounded-full bg-royal" />
        </div>
        <motion.div style={{ opacity: live }} className="mt-4 flex items-center justify-between">
          <span className="font-mono-tabular inline-flex items-center gap-2 rounded-full bg-royal px-3 py-1.5 text-[11px] font-medium text-white sm:text-xs">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Live
          </span>
        </motion.div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ parts of the stage */

function Tab({ p, i, name }: { p: Progress; i: number; name: string }) {
  const w = windowFor(i);
  const opacity = useTransform(p, w, edges(i, 0.45, 1, 0.45));
  const line = useTransform(p, w, edges(i, 0, 1, 0));
  return (
    <motion.span
      style={{ opacity }}
      className="font-mono-tabular relative px-2 py-2 text-[11px] text-navy sm:px-3 sm:text-xs"
    >
      {name}
      <motion.span
        aria-hidden="true"
        style={{ scaleX: line }}
        className="absolute inset-x-2 bottom-0 h-0.5 origin-left rounded-full bg-royal"
      />
    </motion.span>
  );
}

/**
 * Vertical timeline on the start edge of the screen (the right edge in Arabic): a thin track, a
 * royal fill and a dot that move down as the visitor scrolls, and one point per step that lights
 * when the dot reaches it. The dot at the top is where the logo, after spinning into a dot, lands
 * (see LogoFlow, which finds the track through data-flow-line).
 */
function Timeline({ p, steps }: { p: Progress; steps: ProcessCopy['steps'] }) {
  const headTop = useTransform(p, (v) => `${v * 100}%`);
  return (
    <div
      data-flow-line
      aria-hidden="true"
      className="absolute start-4 top-[76px] bottom-[11svh] w-px bg-powder sm:start-6 lg:top-11"
    >
      <motion.div style={{ scaleY: p }} className="absolute inset-0 origin-top bg-royal" />
      {steps.map((s, i) => (
        <TimelinePoint key={s.title} p={p} i={i} title={s.title} />
      ))}
      <motion.span
        style={{ top: headTop }}
        className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-royal shadow-[0_0_0_5px_rgba(65,105,225,0.18)]"
      />
    </div>
  );
}

function TimelinePoint({ p, i, title }: { p: Progress; i: number; title: string }) {
  const at = i / (STEPS - 1);
  // The point lights when the dot gets to it; the first one is lit from the start
  const lit = useTransform(p, [Math.max(0, at - 0.04), Math.max(0.0001, at)], [i === 0 ? 1 : 0, 1]);
  const background = useTransform(lit, [0, 1], ['#f8f7f5', '#4169e1']);
  const border = useTransform(lit, [0, 1], ['#afc8d9', '#4169e1']);
  const w = windowFor(i);
  const labelOpacity = useTransform(p, w, edges(i, 0.4, 1, 0.4));
  return (
    <>
      <motion.span
        style={{ top: `${at * 100}%`, backgroundColor: background, borderColor: border }}
        className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border"
      />
      <motion.span
        style={{ top: `${at * 100}%`, opacity: labelOpacity }}
        className="absolute start-4 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap"
      >
        <span className="font-mono-tabular text-[10px] font-medium text-royal sm:text-[11px]">0{i + 1}</span>
        <span className="hidden text-xs font-bold text-navy lg:inline">{title}</span>
      </motion.span>
    </>
  );
}

function StepText({
  p,
  i,
  step,
  closing,
}: {
  p: Progress;
  i: number;
  step: ProcessCopy['steps'][number];
  closing: string;
}) {
  const Icon = STEP_ICONS[i] ?? Lightbulb;
  const closingOpacity = useTransform(p, [0.93, 0.98], [0, 1]);
  return (
    <li className="absolute inset-x-0 top-0">
      <Layer p={p} i={i} lift={26} blur>
        <div className="flex items-center gap-4">
          <span className="font-mono-tabular text-5xl leading-none font-bold text-royal sm:text-6xl">
            0{i + 1}
          </span>
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-ice text-royal">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <h3 className="mt-4 text-2xl leading-tight font-bold text-navy sm:text-3xl">{step.title}</h3>
        <p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-muted sm:text-base">{step.text}</p>
        {i === STEPS - 1 && (
          <motion.p
            style={{ opacity: closingOpacity }}
            className="mt-5 border-t border-powder/60 pt-4 text-base font-bold text-navy sm:text-lg"
          >
            {closing}
          </motion.p>
        )}
      </Layer>
    </li>
  );
}

/* ------------------------------------------------------------------ the section */

function PinnedStory({ process }: { process: ProcessCopy }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  // Everything below reads this copy of the scroll progress instead of scrollYProgress itself.
  // Values derived straight from scrollYProgress get handed to the browser's native scroll
  // timeline, which mishandled the fade windows here (the first step never faded out); copying the
  // value keeps the animation on the page's own frame loop.
  const p = useMotionValue(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => p.set(v));
  useEffect(() => {
    p.set(scrollYProgress.get());
  }, [p, scrollYProgress]);

  const haloX = useTransform(p, [0, 1], ['-8%', '8%']);
  const haloY = useTransform(p, [0, 1], ['6%', '-6%']);
  const hint = useTransform(p, [0, 0.05], [1, 0]);

  return (
    <section
      ref={sectionRef}
      id="process"
      aria-labelledby="process-title"
      className="relative h-[360svh] w-full bg-[linear-gradient(to_bottom,var(--color-mist),var(--color-cloud)_160px,var(--color-cloud)_calc(100%-200px),var(--color-cream))]"
    >
      <div data-flow-stage className="sticky top-0 h-[100svh] overflow-hidden">
        <Sparkles tone="light" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -start-[12%] bottom-[2%] h-[60svh] w-[60svh] rounded-full bg-[radial-gradient(closest-side,rgba(213,168,141,0.24),transparent)]"
        />
        <motion.div
          aria-hidden="true"
          style={{ x: haloX, y: haloY }}
          className="pointer-events-none absolute -end-[10%] top-[10%] h-[70svh] w-[70svh] rounded-full bg-[radial-gradient(closest-side,rgba(175,200,217,0.5),transparent)]"
        />

        <div className="relative mx-auto flex h-full max-w-[1120px] flex-col justify-center pe-5 ps-12 pt-20 pb-14 sm:pe-6 sm:ps-14 sm:pt-24 sm:pb-16 lg:ps-28">
          <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-14">
            {/* Start side: heading, then the four steps stacked on top of each other */}
            <div>
              <h2
                id="process-title"
                className="hero-display mt-3 text-2xl leading-[1.25] font-bold text-navy sm:text-4xl"
              >
                <Hl text={process.title} />
              </h2>
              <p className="mt-3 hidden max-w-[44ch] text-base leading-relaxed text-muted [@media(min-height:760px)]:sm:block">
                {process.intro}
              </p>

              <ol className="relative mt-5 h-[285px] sm:mt-8 sm:h-[300px]">
                {process.steps.map((step, i) => (
                  <StepText key={step.title} p={p} i={i} step={step} closing={process.closing} />
                ))}
              </ol>

              <motion.p
                style={{ opacity: hint }}
                className="font-mono-tabular mt-2 hidden items-center gap-2 text-[11px] text-muted sm:flex ltr:uppercase ltr:tracking-[0.12em]"
              >
                <ArrowDown className="h-3.5 w-3.5 animate-bounce text-royal" aria-hidden="true" />
                {process.scrollHint}
              </motion.p>
            </div>

            {/* End side: a demo window that changes with the step */}
            <div
              dir="ltr"
              aria-hidden="true"
              className="relative h-[min(34svh,300px)] w-full justify-self-center overflow-hidden rounded-[28px] border border-powder/70 bg-white/80 shadow-[0_14px_40px_rgba(213,168,141,0.29)] backdrop-blur-sm md:h-[min(56svh,440px)] md:max-w-[560px] md:justify-self-end"
            >
              <div className="flex h-10 items-center gap-3 border-b border-powder/60 bg-cloud/70 px-4">
                <span className="flex gap-1.5 max-sm:hidden">
                  <span className="h-2.5 w-2.5 rounded-full bg-powder" />
                  <span className="h-2.5 w-2.5 rounded-full bg-powder" />
                  <span className="h-2.5 w-2.5 rounded-full bg-powder" />
                </span>
                <span className="flex">
                  {TABS.map((name, i) => (
                    <Tab key={name} p={p} i={i} name={name} />
                  ))}
                </span>
              </div>
              <div className="absolute inset-x-0 top-10 bottom-0">
                <Layer p={p} i={0} scale className="absolute inset-0">
                  <IdeaArt p={p} />
                </Layer>
                <Layer p={p} i={1} scale className="absolute inset-0">
                  <PlanArt p={p} />
                </Layer>
                <Layer p={p} i={2} scale className="absolute inset-0">
                  <DesignArt p={p} />
                </Layer>
                <Layer p={p} i={3} scale className="absolute inset-0">
                  <BuildArt p={p} />
                </Layer>
              </div>
            </div>
          </div>

        </div>

        <Timeline p={p} steps={process.steps} />
      </div>
    </section>
  );
}

/** On phones, and with reduced motion, there is no pinning or scroll animation: a short plain list */
function SimpleStory({ process }: { process: ProcessCopy }) {
  return (
    <section
      id="process"
      aria-labelledby="process-title"
      className="w-full bg-[linear-gradient(to_bottom,var(--color-mist),var(--color-cream)_160px)] px-5 py-12 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-[560px]">
        <h2 id="process-title" className="hero-display text-center text-2xl leading-[1.4] font-bold text-navy sm:text-3xl">
          <Hl text={process.title} />
        </h2>
        <ol className="mt-7 divide-y divide-powder/50 rounded-[20px] border border-powder/70 bg-white px-4">
          {process.steps.map((step, i) => {
            const Icon = STEP_ICONS[i] ?? Lightbulb;
            return (
              <li key={step.title} className="flex items-start gap-3 py-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ice text-royal">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-navy">{step.title}</h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">{step.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-5 text-center text-base font-bold text-navy">{process.closing}</p>
      </div>
    </section>
  );
}

const PHONE = '(max-width: 767px)';

function useIsPhone() {
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches);
  useEffect(() => {
    const query = window.matchMedia(PHONE);
    const onChange = () => setPhone(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return phone;
}

/**
 * Process section under the hero. The section is tall and its content is pinned to the screen while
 * the visitor scrolls: the four steps (idea, plan, design, build and test) swap one after another on
 * the start side, and a demo window on the end side draws a sketch, then a database diagram, then a
 * page wireframe with the theme colors, then a passing test run. A line on the side fills as the
 * scroll moves. Everything is driven by the scroll position,
 * so scrolling back plays it in reverse. On phones and with reduced motion it is a plain list instead.
 */
export default function Process() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const phone = useIsPhone();
  return reduce || phone ? <SimpleStory process={t.process} /> : <PinnedStory process={t.process} />;
}
