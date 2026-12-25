import { useRef, useState, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, Copy, Github, Layers, Linkedin, Mail } from 'lucide-react';
import { useLanguage, type TestimonialItem } from '../i18n';
import { trackEvent } from '../lib/analytics';
import { CONTACT } from '../lib/contact';
import { CONTACT_PAGE, localHref } from '../lib/paths';
import Hl from './Hl';
import Sparkles from './Sparkles';
import { FanCarousel, Orbit, TestimonialCard } from './Testimonials';

const SETTLE = [0.22, 1, 0.36, 1] as const;

/** Size of the enlarged testimonial card; the height is a safe room for it when placing it */
const ZOOM_W = 380;
const ZOOM_H = 360;

/**
 * The closing section: the call to action is a dark card in the middle, and on each side a soft arc
 * turns slowly, carrying the testimonial cards along it (see Testimonials). Below the wide layout
 * the side arcs are dropped and the cards sit on a fan above the call to action instead. The card has a
 * headline with the last words in the hijab color, a line of text, two buttons and the contact
 * links. "Start a project" opens the contact page. A chip shows only when its value is set.
 */
export default function Contact({
  projectsHref = '#projects',
  blendTop = false,
}: {
  projectsHref?: string;
  /** Keeps the top glow inside the section, so it joins a section with the same background above */
  blendTop?: boolean;
}) {
  const { t } = useLanguage();
  const copy = t.contact;
  const tm = t.testimonials;
  const reduce = useReducedMotion() ?? false;
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  // The orbit card under the pointer, shown large and still, with where to put it
  const [zoom, setZoom] = useState<{ item: TestimonialItem; left: number; top: number } | null>(null);

  // Centered on the small card, but pushed inward so it is never cut off at the screen's edge
  const zoomIn = (item: TestimonialItem, box: DOMRect) => {
    const area = sectionRef.current?.getBoundingClientRect();
    if (!area) return;
    const within = (v: number, size: number, room: number) => Math.max(12, Math.min(room - size - 12, v - size / 2));
    setZoom({
      item,
      left: within(box.left + box.width / 2 - area.left, ZOOM_W, area.width),
      top: within(box.top + box.height / 2 - area.top, ZOOM_H, area.height),
    });
  };


  const zoomRef = useRef<HTMLDivElement>(null);
  // Closes once the pointer is outside the large card. Watched from the section, because the card
  // appears under a still pointer, so it cannot count on getting its own leave event. The size is
  // the card's layout size, which the grow-in animation does not change.
  const closeWhenAway = (e: PointerEvent) => {
    const card = zoomRef.current;
    const area = sectionRef.current?.getBoundingClientRect();
    if (!zoom || !card || !area) return;
    const x = e.clientX - area.left - zoom.left;
    const y = e.clientY - area.top - zoom.top;
    if (x < 0 || y < 0 || x > card.offsetWidth || y > card.offsetHeight) setZoom(null);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setCopied(true);
      trackEvent('contact_click', { method: 'copy_email' });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard not available: the address is still shown for selecting
    }
  };

  const chip =
    'inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-sm text-ice transition-colors hover:border-white/35 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-light';

  return (
    <section
      ref={sectionRef}
      data-zoomed={zoom ? true : undefined}
      onPointerMove={closeWhenAway}
      onPointerLeave={() => setZoom(null)}
      id="contact"
      aria-labelledby="contact-title"
      className="relative w-full overflow-clip bg-cream px-4 pt-12 pb-5 sm:px-6 sm:pb-12 lg:flex lg:min-h-[780px] lg:items-center lg:justify-center lg:py-16"
    >
      {/* Soft color behind everything, and a few sparkles */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute ${blendTop ? 'top-0' : '-top-[20%]'} left-[8%] h-[70%] w-[40%] rounded-full bg-[radial-gradient(closest-side,rgba(175,200,217,0.35),transparent)]`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[25%] right-[6%] h-[70%] w-[42%] rounded-full bg-[radial-gradient(closest-side,rgba(213,168,141,0.22),transparent)]"
      />
      <Sparkles tone="light" count={14} />
      <Orbit side="left" items={tm.items} offset={0} sampleLabel={tm.sample} reduce={reduce} onZoom={zoomIn} />
      <Orbit side="right" items={tm.items} offset={2} sampleLabel={tm.sample} reduce={reduce} onZoom={zoomIn} />

      {zoom && (
        <motion.div
          // The screen reader list below already has the words
          aria-hidden="true"
          ref={zoomRef}
          initial={reduce ? false : { opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25, ease: SETTLE }}
          style={{ left: zoom.left, top: zoom.top, width: ZOOM_W }}
          className="absolute z-30 hidden rounded-[20px] bg-white shadow-warm-lg lg:block"
        >
          <TestimonialCard item={zoom.item} sampleLabel={tm.sample} />
        </motion.div>
      )}

      {/* The cards as plain text for screen readers, since the orbits are only a picture of them */}
      <ul className="sr-only">
        {tm.items
          .filter((item) => !item.empty)
          .map((item, i) => (
            <li key={`${item.name}-${i}`}>
              {item.text} — {item.name}, {item.role}
            </li>
          ))}
      </ul>

      {/* Narrow screens: the cards on a fan, before the call to action */}
      <div className="relative mb-10 lg:hidden">
        <FanCarousel />
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 60, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1, ease: SETTLE }}
        className="relative z-20 mx-auto w-full max-w-[540px] overflow-hidden rounded-[32px] bg-ink px-5 py-10 text-center shadow-warm-lg sm:px-9 sm:py-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[30%] left-1/2 h-[80%] w-[90%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(213,168,141,0.22),transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[40%] -start-[10%] h-[70%] w-[60%] rounded-full bg-[radial-gradient(closest-side,rgba(65,105,225,0.28),transparent)]"
        />

        <Sparkles tone="dark" count={9} flip />
        <div className="relative">
          <h2 id="contact-title" className="hero-display text-3xl leading-[1.2] font-bold text-white sm:text-4xl">
            <Hl text={copy.title} tone="dark" />
          </h2>
          <p className="mx-auto mt-3 max-w-[44ch] text-sm leading-relaxed text-ice/80 sm:text-base">{copy.subtitle}</p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={localHref(CONTACT_PAGE)}
              className="group inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-navy shadow-warm transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {copy.primary}
              <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
            </a>
            <a
              href={projectsHref}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-5 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <Layers className="h-4 w-4 text-sand" aria-hidden="true" />
              {copy.secondary}
            </a>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {CONTACT.email && (
              <span className={chip}>
                <Mail className="h-4 w-4 text-sand" aria-hidden="true" />
                <a href={`mailto:${CONTACT.email}`} dir="ltr" className="py-1.5 hover:underline">
                  {CONTACT.email}
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label={copied ? copy.copied : copy.copyEmail}
                  className="grid h-8 w-8 place-items-center rounded-full text-ice/70 transition-colors hover:bg-white/10 hover:text-white"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#8fe5a8]" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                </button>
              </span>
            )}
            {CONTACT.github && (
              <a href={CONTACT.github} target="_blank" rel="noreferrer" className={chip}>
                <Github className="h-4 w-4 text-sand" aria-hidden="true" />
                GitHub
              </a>
            )}
            {CONTACT.linkedin && (
              <a href={CONTACT.linkedin} target="_blank" rel="noreferrer" className={chip}>
                <Linkedin className="h-4 w-4 text-sand" aria-hidden="true" />
                LinkedIn
              </a>
            )}
          </div>

        </div>
      </motion.div>

    </section>
  );
}
