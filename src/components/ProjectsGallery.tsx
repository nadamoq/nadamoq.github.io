import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Check, Code2 } from 'lucide-react';
import { useLanguage, type ProjectItem } from '../i18n';
import { ARTS, ArtFrame, LINKS, TABS } from './Projects';
import Hl from './Hl';
import { projectHref } from '../lib/paths';
import Sparkles from './Sparkles';

const SETTLE = [0.22, 1, 0.36, 1] as const;
const pad = (n: number) => String(n).padStart(2, '0');

/** A project's technologies with version numbers dropped, so "Laravel 12", "PHP 8.3+", and "Tailwind CSS v4" normalize cleanly */
const techOf = (p: ProjectItem) => p.stack.map((s) => s.replace(/\s+(?:CSS\s+)?v?[\d.]+\+?$/i, ''));

/**
 * Every project at once, as a grid of small browser windows. The chips above filter by technology;
 * only technologies used in two or more projects get a chip, so no chip leads to a single card.
 * The first card of the current list is wide, with its screen beside its text.
 */
export default function ProjectsGallery() {
  const { t } = useLanguage();
  const copy = t.projects;
  const reduce = useReducedMotion();
  const [tech, setTech] = useState<string | null>(null);
  const items = copy.items;

  const chips = useMemo(() => {
    const count = new Map<string, number>();
    items.forEach((p) => new Set(techOf(p)).forEach((s) => count.set(s, (count.get(s) ?? 0) + 1)));
    return [...count].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]);
  }, [items]);

  // The technology names are the same in both languages, but guard against a chip that is gone
  const active = chips.some(([name]) => name === tech) ? tech : null;
  const shown = active ? items.filter((p) => techOf(p).includes(active)) : items;

  return (
    <section id="all-projects" aria-labelledby="all-projects-title" className="relative min-h-svh w-full overflow-clip bg-cream px-5 pt-28 pb-14 sm:px-6 sm:pt-32 sm:pb-20">
      <Backdrop />
      <div className="relative mx-auto max-w-[1120px]">
        <h1 id="all-projects-title" className="hero-display text-2xl leading-[1.25] font-bold text-navy sm:text-4xl">
          <Hl text={copy.all.title} />
        </h1>
        <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-muted">{copy.all.intro}</p>

        <div role="group" aria-label={copy.all.filterLabel} className="mt-7 flex flex-wrap gap-2">
          {[[null, items.length] as const, ...chips].map(([name, n]) => {
            const on = name === active;
            return (
              <button
                key={name ?? 'all'}
                type="button"
                aria-pressed={on}
                onClick={() => setTech(name)}
                className={`relative inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                  on ? 'border-navy text-white' : 'border-powder bg-white text-navy hover:border-navy/40'
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="gallery-chip"
                    aria-hidden="true"
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 28 }}
                    className="absolute -inset-px rounded-full bg-navy"
                  />
                )}
                <span className="relative">{name ?? copy.all.filterAll}</span>
                <span dir="ltr" className={`font-mono-tabular relative text-[10px] ${on ? 'text-ice' : 'text-muted'}`}>
                  {pad(n)}
                </span>
              </button>
            );
          })}
        </div>

        <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p, i) => (
              <motion.li
                key={p.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: reduce ? 1 : 0.94 }}
                transition={{ duration: 0.4, ease: SETTLE }}
                className={i === 0 ? 'md:col-span-2' : ''}
              >
                <Card project={p} wide={i === 0} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  );
}

/**
 * The background of the closing contact section (cream, soft blue and hijab glows, sparkles),
 * repeated down this much taller page. The glows are sized in screen units, so they stay round
 * however long the grid is, and none touches the bottom edge, so there is no seam into contact.
 */
function Backdrop() {
  const blue = 'bg-[radial-gradient(closest-side,rgba(175,200,217,0.35),transparent)]';
  const sand = 'bg-[radial-gradient(closest-side,rgba(213,168,141,0.22),transparent)]';
  const glow = 'pointer-events-none absolute h-[75svh] w-[75vw] min-w-[420px] rounded-full sm:w-[45vw]';
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className={`${glow} -top-[12svh] left-[4%] ${blue}`} />
      <div className={`${glow} top-[22%] right-[2%] ${sand}`} />
      <div className={`${glow} top-[48%] left-[2%] ${blue}`} />
      <div className={`${glow} bottom-0 right-[6%] ${sand}`} />
      {/* Two sets of sparkles, one per half, so they do not thin out on the long page */}
      <div className="absolute inset-x-0 top-0 h-1/2">
        <Sparkles tone="light" count={14} />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1/2">
        <Sparkles tone="light" count={14} flip />
      </div>
    </div>
  );
}

function Card({ project: p, wide }: { project: ProjectItem; wide: boolean }) {
  const { t } = useLanguage();
  const copy = t.projects;
  const links = LINKS[p.id] ?? {};
  const Art = ARTS[p.id];

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-powder/70 bg-white shadow-[0_8px_24px_rgba(213,168,141,0.18)] transition-[box-shadow,translate] duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_-12px_rgba(213,168,141,0.7)] ${
        wide ? 'lg:grid lg:grid-cols-[1.1fr_1fr]' : ''
      }`}
    >
      {/* The project's screen in a small window */}
      <div aria-hidden="true" dir="ltr" className={`pointer-events-none flex flex-col bg-mist/60 ${wide ? 'lg:justify-center' : ''}`}>
        <div className="flex h-8 shrink-0 items-center gap-1.5 bg-cloud px-3">
          <span className="h-2 w-2 rounded-full bg-[#ff7a70]" />
          <span className="h-2 w-2 rounded-full bg-[#ffcd5c]" />
          <span className="h-2 w-2 rounded-full bg-[#5ccf7e]" />
          <span className="font-mono-tabular ms-2 truncate text-[10px] text-navy">{TABS[p.id]}</span>
        </div>
        <div className={`overflow-hidden ${wide ? 'lg:flex lg:flex-1 lg:flex-col lg:justify-center' : ''}`}>
          <div className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none">
            {links.image ? (
              <img src={links.image} alt="" loading="lazy" decoding="async" className="aspect-[560/360] w-full object-cover object-top" />
            ) : (
              <ArtFrame>
                <Art />
              </ArtFrame>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col border-t border-powder/60 p-5 sm:p-6">
        <p className="text-[13px] font-medium text-royal">{p.kind}</p>
        <h3 className="hero-display mt-3 text-xl leading-tight font-bold text-navy">
          {/* The ::after stretches this link over the whole card */}
          <a href={projectHref(p.id)} className="outline-none after:absolute after:inset-0 after:z-[1] after:rounded-[22px] group-hover:text-royal focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-navy">
            {p.title}
          </a>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>

        {wide && p.highlights.length > 0 && (
          <ul className="mt-4 space-y-1.5">
            {p.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-sm text-navy">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-royal" strokeWidth={3} aria-hidden="true" />
                {h}
              </li>
            ))}
          </ul>
        )}

        {/* Pushed to the bottom, so the footers line up across a row */}
        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-powder pt-4">
            <p className="min-w-0 text-[13px] text-navy">
              <span className="text-muted">{copy.roleLabel}: </span>
              <span className="font-semibold">{p.role}</span>
            </p>
            {(links.live || links.code) && (
              <div className="relative z-[2] flex gap-2">
                {links.code && (
                  <a
                    href={links.code}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${copy.code}: ${p.title}`}
                    title={copy.code}
                    className="grid h-9 w-9 place-items-center rounded-full border border-powder text-navy transition-colors hover:border-navy hover:bg-cloud focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                  >
                    <Code2 className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                {links.live && (
                  <a
                    href={links.live}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${copy.live}: ${p.title}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-navy px-4 text-sm font-semibold text-white transition-colors hover:bg-royal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                  >
                    {copy.live}
                    <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
