import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useLanguage, type TestimonialItem } from '../i18n';

/** The arc: how many cards ride on it, how far from the middle, and how wide a card is */
const SLOTS = 8;
const ORBIT_R = 330;
const CARD_W = 190;

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  if (/[\u0600-\u06FF]/.test(name)) {
    const first = parts[0]?.charAt(0) ?? '';
    const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';
    return [first, last].filter(Boolean).join(' ');
  }
  return parts
    .slice(0, 2)
    .map((w) => w.charAt(0))
    .join('')
    .toUpperCase();
};

/** One testimonial: the quote mark, the words, and who said them. `small` is the size used on the orbits. */
export function TestimonialCard({ item, sampleLabel, small = false }: { item: TestimonialItem; sampleLabel: string; small?: boolean }) {
  const card = `flex h-full flex-col rounded-[20px] border border-white/80 bg-white/75 text-start shadow-warm-sm backdrop-blur-md ${
    small ? 'p-3.5' : 'p-5 sm:p-6'
  }`;

  // A blank card: the quote mark and faint lines where the words and the name will go
  if (item.empty) {
    return (
      <div aria-hidden="true" className={card}>
        <Quote className={small ? 'h-4 w-4 text-sand/60' : 'h-6 w-6 text-sand/60'} />
        <div className={`flex-1 space-y-2 ${small ? 'mt-3' : 'mt-5'}`}>
          <div className="h-2 w-full rounded-full bg-powder/45" />
          <div className="h-2 w-4/5 rounded-full bg-powder/45" />
        </div>
        <div className={`flex items-center gap-2.5 ${small ? 'mt-3' : 'mt-4'}`}>
          <div className={`shrink-0 rounded-full bg-powder/50 ${small ? 'h-7 w-7' : 'h-10 w-10'}`} />
          <div className="flex-1 space-y-1.5">
            <div className="h-2 w-1/2 rounded-full bg-powder/60" />
            <div className="h-1.5 w-1/3 rounded-full bg-powder/40" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <figure
      className={card}
    >
      <div className="flex items-center justify-between">
        <Quote className={small ? 'h-4 w-4 text-sand' : 'h-6 w-6 text-sand'} aria-hidden="true" />
        {item.sample && (
          <span className="font-mono-tabular rounded-full bg-sand/15 px-2 py-0.5 text-[10px] font-medium text-navy ring-1 ring-sand/40">
            {sampleLabel}
          </span>
        )}
      </div>
      <blockquote dir="auto" className={`min-h-0 flex-1 leading-relaxed text-muted ${small ? 'mt-1.5 line-clamp-4 text-xs' : 'mt-2 overflow-y-auto text-[13px] sm:text-sm'}`}>
        {item.text}
      </blockquote>
      <figcaption className={`flex items-center gap-2.5 ${small ? 'mt-2.5' : 'mt-4 gap-3'}`}>
        <span
          className={`grid shrink-0 place-items-center rounded-full bg-navy font-bold text-white ${small ? 'h-7 w-7 text-[10px]' : 'h-10 w-10 text-xs'}`}
        >
          {initials(item.name)}
        </span>
        <span className="min-w-0">
          <span className={`block truncate font-bold text-navy ${small ? 'text-xs' : 'text-sm'}`}>{item.name}</span>
          <span className={`block truncate text-muted ${small ? 'text-[11px]' : 'text-xs'}`}>{item.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * One side of the closing section: a soft arc that turns slowly (the two sides turn opposite
 * ways) and carries the testimonial cards like a wheel. The cards ride along the arc but stay
 * upright: each one turns back by exactly what the arc turns. Only on wide screens; the middle is
 * left for the call to action. With reduced motion nothing turns.
 */
export function Orbit({
  side,
  items,
  sampleLabel,
  reduce,
  onZoom,
}: {
  side: 'left' | 'right';
  items: TestimonialItem[];
  sampleLabel: string;
  reduce: boolean;
  /** The pointer is over a card with words on it; `box` is where that card is on screen */
  onZoom: (item: TestimonialItem, box: DOMRect) => void;
}) {
  const { lang } = useLanguage();
  const wheel = reduce ? '' : side === 'left' ? 'disc-spin' : 'disc-spin disc-spin--back';
  const counter = reduce ? '' : side === 'left' ? 'disc-spin disc-spin--back' : 'disc-spin';
  if (items.length === 0) return null;
  // Each testimonial sits on one side only and appears once: the left wheel takes the 1st, 3rd, 5th...
  // and the right one the 2nd, 4th, 6th... They are spread evenly and the spare slots stay blank.
  const mine = items.filter((_, i) => i % 2 === (side === 'left' ? 0 : 1));
  const blank: TestimonialItem = { name: '', role: '', text: '', empty: true };
  const itemAt = (k: number) => mine.find((_, j) => Math.round((j * SLOTS) / mine.length) % SLOTS === k) ?? blank;
  return (
    <div
      aria-hidden="true"
      // Left to right whatever the page language: the positions are measured from the left
      dir="ltr"
      className={`pointer-events-none absolute top-1/2 hidden h-0 w-0 lg:block ${
        side === 'left' ? 'left-[calc(50%-720px)]' : 'right-[calc(50%-720px)]'
      }`}
    >
      <div className={`absolute top-0 left-0 h-0 w-0 ${wheel}`}>
        {/* The arc the cards ride on: a soft glow, a thin line, and a fainter line inside it */}
        <div
          style={{ width: ORBIT_R * 2 + 120, height: ORBIT_R * 2 + 120, marginLeft: -ORBIT_R - 60, marginTop: -ORBIT_R - 60 }}
          className="absolute top-0 left-0 rounded-full bg-[radial-gradient(closest-side,transparent_82%,rgba(213,168,141,0.24)_91%,transparent_100%)]"
        />
        <div
          style={{ width: ORBIT_R * 2, height: ORBIT_R * 2, marginLeft: -ORBIT_R, marginTop: -ORBIT_R }}
          className="absolute top-0 left-0 rounded-full border border-sand/65"
        />
        <div
          style={{ width: ORBIT_R * 2 - 56, height: ORBIT_R * 2 - 56, marginLeft: -ORBIT_R + 28, marginTop: -ORBIT_R + 28 }}
          className="absolute top-0 left-0 rounded-full border border-sand/35"
        />
        {/* The cards */}
        {Array.from({ length: SLOTS }, (_, k) => {
          const angle = (360 / SLOTS) * k;
          const item = itemAt(k);
          return (
            <div
              key={k}
              style={{ transform: `rotate(${angle}deg) translateY(-${ORBIT_R}px)` }}
              className="absolute top-0 left-0 h-0 w-0"
            >
              <div className={`absolute top-0 left-0 h-0 w-0 ${counter}`}>
                <div style={{ transform: `rotate(${-angle}deg)` }} className="absolute top-0 left-0 h-0 w-0">
                  <div
                    dir={lang === 'ar' ? 'rtl' : 'ltr'}
                    style={{ width: CARD_W, marginLeft: -CARD_W / 2, marginTop: -62 }}
                    className={`absolute top-0 left-0 ${item.empty ? '' : 'pointer-events-auto'}`}
                    onPointerEnter={item.empty ? undefined : (e) => onZoom(item, e.currentTarget.getBoundingClientRect())}
                  >
                    <TestimonialCard item={item} sampleLabel={sampleLabel} small />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * The version for screens too narrow for the side orbits: the cards sit on an arc like a fan. The
 * one in front is flat and large, the ones beside it tilt away, drop a little and fade. It moves on
 * by itself (paused while the pointer is over it), and the arrows, the dots or a swipe go to another
 * card. With reduced motion it does not move by itself.
 */
export function FanCarousel() {
  const { t, lang } = useLanguage();
  const copy = t.testimonials;
  const reduce = useReducedMotion() ?? false;
  const isRtl = lang === 'ar';
  const items = copy.items;
  const n = items.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchX, setTouchX] = useState<number | null>(null);
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 640px)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    if (reduce || paused || n < 2) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % n), 5200);
    return () => window.clearInterval(id);
  }, [reduce, paused, n, active]);

  const go = (i: number) => setActive(((i % n) + n) % n);
  const step = wide ? 280 : 200;
  const reach = wide ? 2 : 1;
  const sign = isRtl ? -1 : 1;
  const w = wide ? 280 : 250;

  return (
    <div>
      <p className="text-center text-sm font-bold text-navy">{copy.title.replace(/\*/g, '')}</p>
      <motion.div
        role="group"
        aria-roledescription="carousel"
        aria-label={copy.label}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX === null) return;
          const dx = e.changedTouches[0].clientX - touchX;
          setTouchX(null);
          if (Math.abs(dx) > 40) go(active + ((isRtl ? dx > 0 : dx < 0) ? 1 : -1));
        }}
        className="relative mx-auto mt-6 h-[400px] touch-pan-y sm:h-[390px]"
      >
        {items.map((item, i) => {
          let o = i - active;
          if (o > n / 2) o -= n;
          if (o < -n / 2) o += n;
          const abs = Math.abs(o);
          const shown = abs <= reach;
          return (
            <motion.div
              key={`${item.name}-${i}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${n}`}
              aria-hidden={o !== 0}
              animate={{
                x: o * step * sign,
                y: abs ** 1.7 * 28,
                rotate: o * 7 * sign,
                scale: 1 - abs * 0.1,
                opacity: shown ? 1 - abs * 0.3 : 0,
                filter: `blur(${abs * 0.8}px)`,
              }}
              initial={false}
              transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 90, damping: 18, mass: 0.9 }}
              style={{ zIndex: 10 - abs, pointerEvents: shown ? 'auto' : 'none', width: w, marginLeft: -w / 2 }}
              onClick={() => o !== 0 && go(i)}
              className={`absolute top-0 left-1/2 h-[350px] origin-bottom sm:h-[340px] ${o !== 0 ? 'cursor-pointer' : ''}`}
            >
              <TestimonialCard item={item} sampleLabel={copy.sample} />
            </motion.div>
          );
        })}
      </motion.div>

      <div className="relative mt-4 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => go(active - 1)}
          aria-label={copy.prev}
          className="grid h-10 w-10 place-items-center rounded-full border border-powder bg-white/80 text-navy shadow-warm-sm transition-colors hover:border-navy/40 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          {isRtl ? <ChevronRight className="h-4 w-4" aria-hidden="true" /> : <ChevronLeft className="h-4 w-4" aria-hidden="true" />}
        </button>
        <div className="flex items-center gap-2" role="tablist" aria-label={copy.label}>
          {items.map((item, i) => (
            <button
              key={`${item.name}-dot-${i}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`${i + 1} / ${n}`}
              onClick={() => go(i)}
              className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                i === active ? 'w-6 bg-sand' : 'w-2 bg-powder hover:bg-steel'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(active + 1)}
          aria-label={copy.next}
          className="grid h-10 w-10 place-items-center rounded-full border border-powder bg-white/80 text-navy shadow-warm-sm transition-colors hover:border-navy/40 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          {isRtl ? <ChevronLeft className="h-4 w-4" aria-hidden="true" /> : <ChevronRight className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
