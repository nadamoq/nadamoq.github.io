import type { ReactNode, RefObject } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Hand, MousePointer2 } from 'lucide-react';
import { useLanguage } from '../i18n';
import { useAvailableSections } from '../lib/useAvailableSections';
import AnimatedWords from './AnimatedWords';
import HeroBackdrop from './HeroBackdrop';
import IdeaBulb from './IdeaBulb';
import { useBulbPulse } from '../lib/useBulbPulse';
import { CONTACT_PAGE, localHref } from '../lib/paths';

interface HeroProps {
  /** The pointer is tracked against this element, so the character follows it across the whole hero */
  stageRef: RefObject<HTMLElement | null>;
  /** CSS aspect-ratio of the character canvas, e.g. "896 / 1189" */
  characterAspect: string;
  /** The character itself (canvas) */
  children: ReactNode;
}

/** Fades and lifts its content in once; skipped when the visitor prefers reduced motion. */
function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** The faint line under the slogan that tells the visitor to move the mouse; it fades away at the first move. */
function CursorHint({ text, touch }: { text: string; touch: boolean }) {
  const { moved } = useBulbPulse();
  const Icon = touch ? Hand : MousePointer2;
  return (
    <p
      aria-hidden="true"
      className={`mt-3 flex items-center gap-2 text-xs text-muted transition-opacity duration-700 ${moved ? 'opacity-0' : 'opacity-100'}`}
    >
      <Icon className="h-3.5 w-3.5 animate-pulse text-royal" aria-hidden="true" />
      {text}
    </p>
  );
}

/**
 * Hero: on wide screens "who I am" (greeting, slogan and the stack line) sits on the start side,
 * the character in the middle, and "what I do" (I build websites, with the list of what I am
 * working on under it) on the end side. Below that width everything stacks: greeting, then the
 * character, then the "what I build" section.
 * The buttons render only when their section exists.
 */
export default function Hero({ stageRef, characterAspect, children }: HeroProps) {
  const { t } = useLanguage();
  const { hero } = t;
  const available = useAvailableSections();
  const touch = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;

  return (
    <section
      ref={stageRef}
      data-hero-stage
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-end overflow-x-clip bg-mist pt-24 sm:pt-28"
    >
      <HeroBackdrop />
      <div className="relative mx-auto flex w-full max-w-[1232px] flex-col px-5 pb-12 sm:px-6 xl:block xl:pb-0">
        {/* Start side: badge, greeting, the slogan under it, buttons */}
        <div className="relative z-10 flex flex-col items-start xl:absolute xl:start-6 xl:top-[40%] xl:w-[420px] xl:-translate-y-1/2">
          <Reveal delay={0.08}>
            <h1 className="hero-display text-[2.75rem] leading-[1.15] font-bold text-navy sm:text-6xl">
              {hero.greeting}{' '}
              {/* The name: royal blue with a light sweep that passes over it now and then, and two
                  small glints that twinkle beside it. The whole word is one piece (never split into
                  letters), so Arabic keeps its joined shapes. */}
              <span className="name-shine relative inline-block">
                {hero.firstName}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="hero-glint absolute -top-[0.1em] -end-[0.35em] h-[0.42em] w-[0.42em] text-royal"
                  style={{ ['--dur' as string]: '3.2s', ['--delay' as string]: '1.8s' }}
                >
                  <path d="M12 0C12.9 7.2 16.8 11.1 24 12C16.8 12.9 12.9 16.8 12 24C11.1 16.8 7.2 12.9 0 12C7.2 11.1 11.1 7.2 12 0Z" />
                </svg>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="hero-glint absolute -bottom-[0.05em] -start-[0.3em] h-[0.26em] w-[0.26em] text-sand"
                  style={{ ['--dur' as string]: '3.9s', ['--delay' as string]: '2.9s' }}
                >
                  <path d="M12 0C12.9 7.2 16.8 11.1 24 12C16.8 12.9 12.9 16.8 12 24C11.1 16.8 7.2 12.9 0 12C7.2 11.1 11.1 7.2 12 0Z" />
                </svg>
              </span>
              .
            </h1>
          </Reveal>

          {/* The slogan comes in word by word, the soft line first, then the strong one */}
          <p className="mt-5 text-2xl leading-snug sm:text-3xl">
            <span className="hero-soft block text-navy/80">
              <AnimatedWords key={hero.taglineSoft} text={hero.taglineSoft} delay={0.6} endAdornment={<IdeaBulb />} />
            </span>
            <span className="block font-bold text-navy">
              <AnimatedWords key={hero.taglineStrong} text={hero.taglineStrong} delay={1.1} />
            </span>
          </p>

          <Reveal delay={1.9}>
            <CursorHint text={touch ? hero.touchHint : hero.cursorHint} touch={touch} />
          </Reveal>

          <Reveal delay={0.24}>
            <p className="mt-5 max-w-[32ch] text-base leading-relaxed text-balance text-muted sm:text-lg">
              {hero.sub}
            </p>
          </Reveal>

          {(available.includes('projects') || available.includes('contact')) && (
            <Reveal delay={0.32} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              {available.includes('projects') && (
                <a
                  href="#projects"
                  className="group inline-flex items-center gap-3 rounded-full bg-navy py-2 ps-6 pe-2 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(213,168,141,0.5)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
                >
                  {hero.ctaPrimary}
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15 transition-colors group-hover:bg-white/25">
                    <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                  </span>
                </a>
              )}
              {available.includes('contact') && (
                <a
                  href={localHref(CONTACT_PAGE)}
                  className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-muted transition-colors hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
                >
                  {hero.ctaSecondary}
                  <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden="true" />
                </a>
              )}
            </Reveal>
          )}
        </div>

        {/* End side: what I build, and under it what I am working on. Below the wide layout it
            comes after the character (order-3). */}
        <Reveal
          delay={0.32}
          className="relative z-10 order-3 mt-6 w-full max-w-sm xl:absolute xl:end-6 xl:top-[40%] xl:mt-0 xl:w-[340px] xl:max-w-none xl:-translate-y-1/2 xl:text-end"
        >
          <p className="text-2xl leading-snug font-bold text-balance text-navy sm:text-3xl xl:text-2xl">
            {hero.intro.split('\n').map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <aside aria-label={hero.nowLabel} className="mt-6">
            <p className="font-mono-tabular mb-3 text-[11px] text-muted ltr:uppercase ltr:tracking-[0.16em]">
              — {hero.nowLabel} —
            </p>
            <ul className="space-y-2">
              {hero.now.map((item) => (
                <li
                  key={item.title}
                  className="flex items-center gap-3 rounded-2xl border border-powder/60 bg-white/80 px-4 py-3 shadow-warm-sm backdrop-blur-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-navy">{item.title}</p>
                    <p className="truncate text-xs text-muted">{item.meta}</p>
                  </div>
                  <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-royal" />
                </li>
              ))}
            </ul>
          </aside>
        </Reveal>

        {/* Middle: the character, on a soft powder-blue glow */}
        <div
          data-hero-character
          className="relative order-2 mx-auto mt-8 w-[min(100%,520px,58svh)] select-none xl:mt-0"
          style={{ aspectRatio: characterAspect }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-[18%] top-[8%] bottom-[10%] rounded-full bg-[radial-gradient(closest-side,rgba(175,200,217,0.5),transparent)]"
          />
          {/* The character image has a slightly yellow background (#f8f6eb). This nudges blue up by
              10/255 so that background lands on the page's Warm Mist (#f8f7f5) with no visible box. */}
          <svg aria-hidden="true" focusable="false" className="pointer-events-none absolute h-0 w-0">
            <filter id="character-bg-fix" colorInterpolationFilters="sRGB">
              <feColorMatrix
                type="matrix"
                values="1 0 0 0 0  0 1 0 0 0.004  0 0 1 0 0.039  0 0 0 1 0"
              />
            </filter>
          </svg>
          {children}
        </div>
      </div>
    </section>
  );
}
