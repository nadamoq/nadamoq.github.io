import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Logo from './Logo';
import BulbIcon from './BulbIcon';
import { useLanguage } from '../i18n';
import { characterReady } from '../lib/pageReady';
import { BULB_LIT_EVENT, markLoaderDone } from '../lib/bulbStory';
import { visitedBefore } from '../lib/visit';

const MIN_MS = 900;
const REDUCED_MS = 300;
/** Safety net: lift the loader after this long even if something never finishes loading */
const MAX_WAIT_MS = 4000;
const EASE = [0.22, 1, 0.36, 1] as const;
/** A gentle in-out curve for the curtain, so it parts softly instead of snapping open */
const SOFT = [0.45, 0, 0.2, 1] as const;

/** The circuit: requests come in from the left, pass through the chip, and answers leave on the right. */
const IN_TRACES = [
  { d: 'M90 90 H190 V200 H330', label: 'API', x: 90, y: 90 },
  { d: 'M60 170 H150 V215 H330', label: 'AUTH', x: 60, y: 170 },
  { d: 'M60 290 H150 V245 H330', label: 'DB', x: 60, y: 290 },
  { d: 'M90 370 H190 V260 H330', label: 'CACHE', x: 90, y: 370 },
];
const OUT_TRACES = [
  { d: 'M470 200 H610 V90 H710', label: 'JSON', x: 710, y: 90 },
  { d: 'M470 215 H650 V170 H740', label: 'QUEUE', x: 740, y: 170 },
  { d: 'M470 245 H650 V290 H740', label: 'LOGS', x: 740, y: 290 },
  { d: 'M470 260 H610 V370 H710', label: 'UI', x: 710, y: 370 },
];

const STEPS = {
  ar: ['نتّصل بالـ API', 'نجهّز قاعدة البيانات', 'نرسم الشخصية', 'كل شي جاهز'],
  en: ['Connecting to the API', 'Warming up the database', 'Drawing the character', 'All set'],
};

function stepIndex(p: number) {
  if (p < 30) return 0;
  if (p < 62) return 1;
  if (p < 96) return 2;
  return 3;
}

// Coming back to the home page: there is no loader, so the page counts as in view from the start
if (visitedBefore) markLoaderDone();

/**
 * Loader for the home page, on the first page of a visit only. A backend circuit on a navy screen: requests run along
 * the traces into a chip carrying the N mark, and answers leave on the other side, while a counter
 * climbs with the real loading. When the page, the fonts and the character are all in, the screen
 * parts down the middle like a curtain. With reduced motion it is a still screen and a short fade.
 */
export default function Loader() {
  const { lang, t } = useLanguage();
  const reduce = useReducedMotion();
  const [show, setShow] = useState(!visitedBefore);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const readyRef = useRef(false);
  const readyAtRef = useRef(0);
  const settledAtRef = useRef(0);
  const bulbRef = useRef<HTMLDivElement>(null);
  /** Where the loader's bulb was when the curtain started to open: it flies up to the headline from there */
  const [flight, setFlight] = useState<{ x: number; y: number; size: number } | null>(null);

  // The loader is done: remember where its bulb is, tell the page, and let the curtain open
  const finish = useCallback(() => {
    const box = bulbRef.current?.getBoundingClientRect();
    markLoaderDone();
    if (box && !reduce) {
      setFlight({ x: box.left + box.width / 2, y: box.top + box.height / 2, size: box.width });
    } else {
      window.dispatchEvent(new Event(BULB_LIT_EVENT));
    }
    setShow(false);
  }, [reduce]);

  // Lift only when the whole page is in: the window load, the fonts, the character, and the minimum
  // time on screen. The safety timeout makes sure it never stays up for good.
  useEffect(() => {
    if (!show) return;
    document.documentElement.style.overflow = 'hidden';
    let cancelled = false;

    const pageLoaded =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }));
    const fonts = document.fonts ? document.fonts.ready.then(() => undefined) : Promise.resolve();
    const minTime = new Promise<void>((resolve) => window.setTimeout(resolve, reduce ? REDUCED_MS : MIN_MS));
    const everything = Promise.all([pageLoaded, fonts, characterReady, minTime]);
    const safety = new Promise<void>((resolve) => window.setTimeout(resolve, MAX_WAIT_MS));

    Promise.race([everything, safety]).then(() => {
      if (cancelled) return;
      readyAtRef.current = performance.now();
      readyRef.current = true;
      setReady(true);
    });

    return () => {
      cancelled = true;
      document.documentElement.style.overflow = '';
    };
  }, [show, reduce]);

  // The counter eases toward 90 while loading, then runs to 100 once everything is in; the curtain
  // opens when it gets there. Reduced motion skips the count and lifts as soon as it is ready.
  useEffect(() => {
    if (show && reduce && ready) finish();
  }, [show, reduce, ready, finish]);

  useEffect(() => {
    if (!show || reduce) return;
    let raf = 0;
    let last = performance.now();
    let p = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      const done = readyRef.current;
      const target = done ? 100 : 90;
      p += (target - p) * (1 - Math.exp(-dt * (done ? 6 : 1.4)));
      // Once everything is in, it reaches 100 within a moment even if frames are slow; the bulb is lit
      // at that point and stays lit for a beat before the curtain opens.
      if (done && (p >= 99.3 || now - readyAtRef.current > 700)) {
        if (!settledAtRef.current) {
          settledAtRef.current = now;
          setProgress(100);
        }
        if (now - settledAtRef.current > 250) {
          finish();
          return;
        }
        raf = requestAnimationFrame(loop);
        return;
      }
      setProgress(p);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [show, reduce, finish]);

  const shown = reduce ? (ready ? 100 : 0) : Math.round(progress);
  const caption = STEPS[lang === 'ar' ? 'ar' : 'en'][stepIndex(shown)];
  // The bulb above the chip is off while loading and lights up at the last step ("all set")
  const lit = shown >= 96;

  return (
    <>
    <AnimatePresence>
      {show && (
        <motion.div
          key="loader"
          role="status"
          aria-label={lang === 'ar' ? 'جاري التحميل' : 'Loading'}
          exit={reduce ? { opacity: 0, transition: { duration: 0.3 } } : { opacity: 1, transition: { duration: 1.1 } }}
          className="fixed inset-0 z-[100] overflow-hidden"
        >
          {/* The two halves of the curtain; they part down the middle at the end */}
          <motion.div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-1/2 bg-[#101a57]"
            exit={reduce ? undefined : { x: '-100%', transition: { duration: 0.9, delay: 0.15, ease: SOFT } }}
          />
          <motion.div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-1/2 bg-[#101a57]"
            exit={reduce ? undefined : { x: '100%', transition: { duration: 0.9, delay: 0.15, ease: SOFT } }}
          />

          {/* Everything on the stage; it fades in softly, and fades out just before the curtain parts */}
          <motion.div
            className="absolute inset-0 grid place-items-center px-4"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.9, ease: 'easeOut' } }}
            exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.6, ease: 'easeInOut' } }}
          >
            {/* Soft glow and a faint grid behind the circuit */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,rgba(65,105,225,0.32),transparent_62%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
            />

            <div className="relative flex w-[min(94vw,780px)] flex-col items-center">
              <div dir="ltr" className="relative w-full">
                <svg viewBox="0 0 800 460" className="block w-full" fill="none" aria-hidden="true" focusable="false">
                  <defs>
                    <linearGradient id="nl-edge" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#9fb8ff" />
                      <stop offset="55%" stopColor="#4169e1" />
                      <stop offset="100%" stopColor="#d5a88d" />
                    </linearGradient>
                    <linearGradient id="nl-chip" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#1d2f8f" />
                      <stop offset="100%" stopColor="#0b1243" />
                    </linearGradient>
                    <filter id="nl-glow" x="-40%" y="-40%" width="180%" height="180%">
                      <feGaussianBlur stdDeviation="5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* The wire from the bulb down to the chip; it glows when the bulb lights */}
                  <line
                    x1="400"
                    y1="112"
                    x2="400"
                    y2="178"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    style={{
                      stroke: lit ? '#fde68a' : '#9fb8ff',
                      strokeOpacity: lit ? 0.85 : 0.25,
                      transition: 'stroke 0.5s ease, stroke-opacity 0.5s ease',
                    }}
                  />

                  {/* Traces: drawn in one after another, then pulses run along them */}
                  {[...IN_TRACES, ...OUT_TRACES].map((tr, i) => (
                    <g key={tr.label}>
                      <path d={tr.d} stroke="#9fb8ff" strokeOpacity="0.16" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                      <motion.path
                        d={tr.d}
                        stroke="#9fb8ff"
                        strokeOpacity="0.55"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={reduce ? false : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.9, delay: 0.1 + i * 0.09, ease: EASE }}
                      />
                      {!reduce &&
                        [0, 0.9].map((offset) => {
                          const begin = `${(i % 4) * 0.22 + offset + 0.9}s`;
                          return (
                            <circle key={offset} r="4" fill={i < 4 ? '#d5a88d' : '#9fb8ff'} opacity="0" filter="url(#nl-glow)">
                              <animateMotion dur="1.8s" begin={begin} repeatCount="indefinite" path={tr.d} />
                              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="1.8s" begin={begin} repeatCount="indefinite" />
                            </circle>
                          );
                        })}
                    </g>
                  ))}

                  {/* Terminals with their names */}
                  {[...IN_TRACES, ...OUT_TRACES].map((tr, i) => (
                    <g key={`n-${tr.label}`}>
                      <motion.rect
                        x={tr.x - 5}
                        y={tr.y - 5}
                        width="10"
                        height="10"
                        rx="2.6"
                        transform={`rotate(45 ${tr.x} ${tr.y})`}
                        fill={i < 4 ? '#d5a88d' : '#9fb8ff'}
                        initial={reduce ? false : { opacity: 0, scale: 0.4 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, delay: 0.5 + i * 0.07 }}
                        style={{ transformOrigin: `${tr.x}px ${tr.y}px`, transformBox: 'fill-box' }}
                      />
                      <text
                        x={tr.x}
                        y={tr.y - 16}
                        textAnchor="middle"
                        fontSize="12"
                        letterSpacing="1.5"
                        fill="#dceaf2"
                        fillOpacity="0.75"
                        fontFamily="'JetBrains Mono', ui-monospace, monospace"
                      >
                        {tr.label}
                      </text>
                    </g>
                  ))}

                  {/* The chip: breathes while loading */}
                  <motion.g
                    animate={reduce ? undefined : { scale: [1, 1.035, 1] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: '400px 230px', transformBox: 'view-box' }}
                  >
                    <g fill="#d5a88d" opacity="0.9">
                      {[205, 225, 245, 265].map((y) => (
                        <g key={y}>
                          <rect x="320" y={y - 4} width="10" height="8" rx="2" />
                          <rect x="470" y={y - 4} width="10" height="8" rx="2" />
                        </g>
                      ))}
                    </g>
                    <rect
                      x="330"
                      y="180"
                      width="140"
                      height="100"
                      rx="22"
                      fill="url(#nl-chip)"
                      stroke="url(#nl-edge)"
                      strokeWidth="3"
                      filter="url(#nl-glow)"
                    />
                  </motion.g>
                </svg>

                {/* The N mark sits on the chip (50% / 50% of the drawing) */}
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-0 grid place-items-center"
                  initial={reduce ? false : { opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
                >
                  <Logo variant="mark" tone="dark" className="h-auto w-[11.5%]" />
                </motion.div>

                {/* The bulb above the chip: the idea. It is off until the last step, then it lights. */}
                <div
                  ref={bulbRef}
                  aria-hidden="true"
                  className="absolute left-1/2 top-[11%] h-9 w-9 -translate-x-1/2 sm:h-11 sm:w-11"
                >
                  <span
                    className="absolute -inset-5 rounded-full bg-[radial-gradient(closest-side,rgb(253_230_138/0.55),transparent)] transition-opacity duration-700"
                    style={{ opacity: lit ? 1 : 0 }}
                  />
                  <BulbIcon lit={lit} className="relative h-full w-full text-ice" />
                </div>
              </div>

              {/* Counter, bar, and what is happening now */}
              <div className="-mt-1 flex flex-col items-center gap-2.5">
                <span dir="ltr" className="font-mono-tabular text-base font-light tracking-wider text-ice/80">
                  {shown}
                  <span className="ms-0.5 text-xs text-sand/80">%</span>
                </span>
                <span className="block h-px w-40 overflow-hidden rounded-full bg-white/10 sm:w-48">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-royal-light/70 to-sand/80"
                    style={{ width: `${shown}%` }}
                  />
                </span>
                <span className="min-h-[1.25rem] text-xs text-ice/70">{caption}</span>
                <span className="font-mono-tabular text-[10px] tracking-[0.22em] text-powder/40 ltr:uppercase">
                  {t.name}
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    {flight && (
      <BulbFlight
        from={flight}
        onDone={() => {
          setFlight(null);
          window.dispatchEvent(new Event(BULB_LIT_EVENT));
        }}
      />
    )}
    </>
  );
}

/**
 * The loader's bulb, carried up to the bulb on the headline while the curtain opens. It lands on the
 * headline's bulb and then lights it. If the headline's bulb is not on the page, it just lights.
 */
function BulbFlight({ from, onDone }: { from: { x: number; y: number; size: number }; onDone: () => void }) {
  const [to] = useState(() => {
    const el = document.querySelector('[data-idea-bulb]');
    if (!el) return null;
    const box = el.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, size: box.width };
  });

  useEffect(() => {
    if (!to) onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!to) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[101]"
      style={{ width: from.size, height: from.size, marginLeft: -from.size / 2, marginTop: -from.size / 2 }}
      initial={{ x: from.x, y: from.y, scale: 1, color: '#dceaf2' }}
      animate={{ x: to.x, y: to.y, scale: to.size / from.size, color: '#365873' }}
      transition={{ duration: 0.95, delay: 0.15, ease: SOFT }}
      onAnimationComplete={onDone}
    >
      <BulbIcon lit className="h-full w-full" />
    </motion.div>
  );
}
