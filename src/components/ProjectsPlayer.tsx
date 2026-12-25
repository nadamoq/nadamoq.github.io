import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  RotateCw,
} from 'lucide-react';
import { useLanguage, type ProjectId } from '../i18n';
import { ARTS, ArtFrame, LINKS, TABS, thumbOf } from './Projects';
import { PROJECTS_PAGE, projectHref, localHref } from '../lib/paths';
import Hl from './Hl';
import { homeProjects } from '../lib/homeProjects';
import ProjectsSwipe from './ProjectsSwipe';
import Sparkles from './Sparkles';

const SETTLE = [0.22, 1, 0.36, 1] as const;
const pad = (n: number) => String(n).padStart(2, '0');

/** What the address bar shows: the live site, else the repository, else a local name */
function addressOf(id: ProjectId): string {
  const links = LINKS[id];
  try {
    if (links?.live) return new URL(links.live).hostname;
    if (links?.code) return new URL(links.code).host + new URL(links.code).pathname;
  } catch {
    // fall through to the local name
  }
  return `${id}.local`;
}

/**
 * Projects as a browser player (a second take on the projects section). A big laptop screen shows
 * the selected project inside a browser window: the address bar, a loading line that runs when you
 * switch, and the page itself. A project with a real full-page screenshot scrolls from top to bottom
 * by itself, back and forth; the others build their drawn mockup up piece by piece. Next to the
 * screen sit the name, role, results, tech and links. Under it a row of small icons picks the
 * project, and the picked one glows. Arrow keys work along the row. Below the wide layout this is
 * replaced by a row of cards to swipe through (ProjectsSwipe).
 */
export default function ProjectsPlayer() {
  const { t, lang } = useLanguage();
  const copy = t.projects;
  const reduce = useReducedMotion();
  const isRtl = lang === 'ar';
  const [index, setIndex] = useState(0);
  const iconRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // The screenshot only starts scrolling once the screen is in view, so it always begins at the top
  // of the page (running it from page load would leave it part-way down by the time she scrolls here)
  const screenRef = useRef<HTMLDivElement>(null);
  const screenSeen = useInView(screenRef, { amount: 0.5 });
  const items = homeProjects(copy.items);
  const item = items[Math.min(index, items.length - 1)];

  // If the list shrinks (another language, fewer items), stay inside it
  useEffect(() => {
    if (index > items.length - 1) setIndex(0);
  }, [index, items.length]);

  const pick = (i: number, focus = false) => {
    const next = Math.min(items.length - 1, Math.max(0, i));
    setIndex(next);
    if (focus) iconRefs.current[next]?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    const toward = (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0) * (isRtl ? -1 : 1);
    if (toward !== 0) {
      e.preventDefault();
      pick(index + toward, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      pick(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      pick(items.length - 1, true);
    }
  };

  if (!item) return null;
  const links = LINKS[item.id] ?? {};
  const Art = ARTS[item.id];

  return (
    <section id="projects" aria-labelledby="projects-title" className="relative w-full overflow-clip bg-cream px-5 py-12 sm:px-6 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -start-[10%] top-[10%] h-[70svh] w-[70svh] rounded-full bg-[radial-gradient(closest-side,rgba(175,200,217,0.45),transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-[8%] bottom-[4%] h-[55svh] w-[55svh] rounded-full bg-[radial-gradient(closest-side,rgba(213,168,141,0.2),transparent)]"
      />

      <Sparkles tone="light" flip />
      <div className="relative mx-auto max-w-[1120px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="projects-title"className="hero-display mt-3 text-2xl leading-[1.25] font-bold text-navy sm:text-4xl">
              <Hl text={copy.title} />
            </h2>
            <p className="mt-3 max-w-[48ch] text-base leading-relaxed text-muted">{copy.intro}</p>
          </div>
        </div>

        <div className="lg:hidden">
          <ProjectsSwipe />
        </div>

        <div className="hidden lg:block">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 60, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 1, ease: SETTLE }}
          className="mt-8 grid items-center gap-6 sm:mt-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10"
        >
          {/* The laptop: a dark bezel, the browser window inside it, a thin base under it */}
          <div className="relative mx-auto w-full max-w-[560px] lg:max-w-[480px]">
            <div className="rounded-[22px] bg-navy p-2.5 shadow-[0_24px_60px_-14px_rgba(213,168,141,0.75)] sm:rounded-[28px] sm:p-3">
              <div dir="ltr" className="overflow-hidden rounded-[14px] bg-white sm:rounded-[18px]">
                {/* Browser chrome */}
                <div className="flex h-10 items-center gap-3 bg-cloud px-3 sm:px-4">
                  <span aria-hidden="true" className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff7a70]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ffcd5c]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#5ccf7e]" />
                  </span>
                  <span className="font-mono-tabular hidden shrink-0 text-[11px] text-navy sm:inline">{TABS[item.id]}</span>
                  <span className="font-mono-tabular flex h-6 min-w-0 flex-1 items-center gap-2 rounded-full border border-powder/70 bg-white px-3 text-[11px] text-muted">
                    <RotateCw className="h-3 w-3 shrink-0 text-steel" aria-hidden="true" />
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={item.id}
                        initial={reduce ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="truncate"
                      >
                        {addressOf(item.id)}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </div>

                {/* The page. The loading line runs along its top edge whenever the project changes. */}
                <div ref={screenRef} id="player-screen" role="tabpanel" aria-live="polite" className="relative aspect-[560/360] w-full overflow-hidden bg-mist">
                  {!reduce && (
                    <motion.span
                      key={`load-${item.id}`}
                      aria-hidden="true"
                      initial={{ scaleX: 0, opacity: 1 }}
                      animate={{ scaleX: [0, 0.65, 1], opacity: [1, 1, 0] }}
                      transition={{ duration: 1.1, times: [0, 0.55, 1], ease: 'easeOut' }}
                      className="absolute inset-x-0 top-0 z-10 h-[3px] origin-left bg-royal"
                    />
                  )}
                  <a href={localHref(projectHref(item.id))} aria-label={`${copy.detail.open}: ${item.title}`} className="absolute inset-0 z-20 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-royal" />
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={item.id}
                      initial={reduce ? false : { opacity: 0, scale: 1.03, filter: 'blur(8px)' }}
                      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98, filter: 'blur(6px)' }}
                      transition={{ duration: 0.45, ease: SETTLE }}
                      className="absolute inset-0"
                    >
                      {links.image ? (
                        <img
                          src={links.image}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          data-play={screenSeen}
                          className="player-shot absolute inset-0 h-full w-full object-cover object-top"
                        />
                      ) : (
                        <ArtFrame>
                          <Art />
                        </ArtFrame>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
            {/* The base of the laptop */}
            <div aria-hidden="true" className="mx-auto -mt-px h-3 w-full rounded-b-[18px] bg-[linear-gradient(to_bottom,var(--color-sand),var(--color-powder))] shadow-warm sm:w-[108%] sm:max-w-none sm:-translate-x-[3.7%] sm:rtl:translate-x-[3.7%]">
              <div className="mx-auto h-1 w-24 rounded-b-md bg-navy/30" />
            </div>
          </div>

          {/* The details of the picked project */}
          <div className="min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={item.id}
                initial={reduce ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16 }}
                transition={{ duration: 0.45, ease: SETTLE }}
              >
                <p className="text-[13px] font-medium text-royal">{item.kind}</p>
                <h3 className="hero-display mt-3 text-2xl leading-tight font-bold text-navy sm:text-3xl">{item.title}</h3>
                <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-muted sm:text-base">{item.text}</p>

                <p className="mt-4 text-sm text-navy">
                  <span className="font-mono-tabular text-[11px] text-muted ltr:uppercase ltr:tracking-[0.12em]">{copy.roleLabel}</span>
                  <span className="mx-2 text-powder" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-semibold">{item.role}</span>
                </p>

                {item.highlights.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {item.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-sm text-navy">
                        <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-royal text-white">
                          <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
                        </span>
                        {h}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <a
                    href={localHref(projectHref(item.id))}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-royal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                  >
                    {copy.detail.open}
                    <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                  </a>
                    {links.live && (
                      <a
                        href={links.live}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-powder bg-white/70 text-navy hover:border-navy/40 hover:bg-white px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                      >
                        {copy.live}
                        <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                      </a>
                    )}
                    {links.code && (
                      <a
                        href={links.code}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-powder bg-white/70 text-navy hover:border-navy/40 hover:bg-white px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                      >
                        <Code2 className="h-4 w-4" aria-hidden="true" />
                        {copy.code}
                      </a>
                    )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* The picker: every project as a small screen, side by side; the picked one lifts and glows */}
        <div role="tablist" aria-label={copy.label} onKeyDown={onKey} className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:grid-cols-[repeat(auto-fit,minmax(118px,1fr))] sm:gap-4">
          {items.map((it, i) => {
            const on = i === index;
            const ThumbArt = ARTS[it.id];
            const shot = LINKS[it.id]?.image;
            return (
              <button
                key={it.id}
                ref={(el) => {
                  iconRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="player-screen"
                tabIndex={on ? 0 : -1}
                onClick={() => pick(i)}
                className={`group relative flex min-w-0 flex-col gap-2 rounded-2xl text-start transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy ${
                  on ? '-translate-y-1.5' : 'opacity-70 hover:-translate-y-0.5 hover:opacity-100'
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="player-glow"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    className="absolute -inset-1.5 rounded-[20px] bg-royal/20 shadow-[0_0_30px_rgba(65,105,225,0.5)] ring-2 ring-royal"
                  />
                )}
                <span
                  dir="ltr"
                  aria-hidden="true"
                  className="pointer-events-none relative block overflow-hidden rounded-xl border border-powder/80 bg-white shadow-[0_6px_16px_rgba(213,168,141,0.29)]"
                >
                  <span className="flex h-3.5 items-center gap-1 bg-cloud px-1.5">
                    <span className="h-1 w-1 rounded-full bg-powder" />
                    <span className="h-1 w-1 rounded-full bg-powder" />
                    <span className="h-1 w-1 rounded-full bg-powder" />
                  </span>
                  {shot ? (
                    <span className="relative block aspect-[560/360] w-full overflow-hidden bg-mist/60">
                      <img src={thumbOf(it.id)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-top" />
                    </span>
                  ) : (
                    <ArtFrame>
                      <ThumbArt />
                    </ArtFrame>
                  )}
                </span>
                <span className="relative flex items-baseline gap-1.5 px-0.5">
                  <span className="font-mono-tabular text-[10px] font-bold text-royal" dir="ltr">
                    {pad(i + 1)}
                  </span>
                  <span className={`line-clamp-1 text-[12px] leading-tight transition-colors ${on ? 'font-bold text-navy' : 'text-muted'}`}>
                    {it.title}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        </div>

        <div className="mt-8 flex justify-center">
          <a
            href={localHref(PROJECTS_PAGE)}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-powder bg-white/70 px-6 text-sm font-semibold text-navy transition-colors hover:border-navy/40 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            {copy.all.viewAll}
            <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
