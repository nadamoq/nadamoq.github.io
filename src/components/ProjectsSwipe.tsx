import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Code2 } from 'lucide-react';
import { useLanguage } from '../i18n';
import { projectHref, localHref } from '../lib/paths';
import { homeProjects } from '../lib/homeProjects';
import { ARTS, ArtFrame, LINKS, thumbOf } from './Projects';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * The home page projects on phones and tablets: one row of cards to swipe through. Each card holds
 * everything about its project (screen, name, short text, tech, links), so nothing has to be picked
 * in one place and read in another. The next card peeks in to show there is more; under the row are
 * two arrows, the position and a progress line.
 */
export default function ProjectsSwipe() {
  const { t } = useLanguage();
  const copy = t.projects;
  const reduce = useReducedMotion();
  const items = homeProjects(copy.items);
  const rowRef = useRef<HTMLUListElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  // Whether the row is on screen, so the first card does not play before the visitor gets here
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  // The current card is the one nearest the middle of the row. Read on every scroll, so it also holds
  // on tablets, where more than one card is fully in view
  const onScroll = () => {
    const row = rowRef.current;
    if (!row) return;
    const box = row.getBoundingClientRect();
    const middle = box.left + box.width / 2;
    let nearest = 0;
    let best = Infinity;
    cardRefs.current.forEach((card, i) => {
      if (!card) return;
      const r = card.getBoundingClientRect();
      const distance = Math.abs(r.left + r.width / 2 - middle);
      if (distance < best) {
        best = distance;
        nearest = i;
      }
    });
    setIndex(nearest);
  };

  const go = (i: number) => {
    const next = Math.min(items.length - 1, Math.max(0, i));
    cardRefs.current[next]?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
  };

  const arrow =
    'grid h-10 w-10 place-items-center rounded-full border border-powder bg-white text-navy disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy';

  return (
    <div className="mt-6">
      {/* The row bleeds to the screen edges, past the section's padding */}
      <ul
        ref={rowRef}
        onScroll={onScroll}
        className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pt-1 pb-3 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((p, i) => {
          const links = LINKS[p.id] ?? {};
          const Art = ARTS[p.id];
          return (
            <li
              key={p.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="relative flex w-[84%] max-w-[360px] shrink-0 snap-center flex-col overflow-hidden rounded-[20px] border border-powder/70 bg-white shadow-[0_8px_22px_rgba(213,168,141,0.22)] sm:w-[360px]"
            >
              <div aria-hidden="true" dir="ltr" className="pointer-events-none border-b border-powder/60">
                {links.image ? (
                  <div className="relative aspect-[560/360] w-full overflow-hidden">
                    {/* The full screenshot scrolls down and back, as on the desktop screen, but only on the
                        current card. It starts from the top each time its turn comes. */}
                    <img src={thumbOf(p.id)} alt="" loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full object-cover object-top ${inView && i === index ? 'player-shot' : ''}`} />
                  </div>
                ) : (
                  <ArtFrame>
                    <Art />
                  </ArtFrame>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="truncate text-[11px] font-medium text-royal">{p.kind}</p>
                <h3 className="hero-display mt-1 text-lg leading-tight font-bold text-navy">{p.title}</h3>
                <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted">{p.text}</p>
                <div className="mt-auto flex gap-2 pt-4">
                  {/* The ::after stretches this link over the whole card */}
                  <a
                    href={localHref(projectHref(p.id))}
                    aria-label={`${copy.detail.open}: ${p.title}`}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-navy text-sm font-semibold text-white after:absolute after:inset-0 after:z-[1]"
                  >
                    {copy.detail.open}
                    <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                  </a>
                  {links.live && (
                    <a href={links.live} target="_blank" rel="noreferrer" aria-label={`${copy.live}: ${p.title}`} className="relative z-[2] grid h-10 w-10 shrink-0 place-items-center rounded-full border border-powder bg-white text-navy">
                      <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                    </a>
                  )}
                  {links.code && (
                    <a href={links.code} target="_blank" rel="noreferrer" aria-label={`${copy.code}: ${p.title}`} className="relative z-[2] grid h-10 w-10 shrink-0 place-items-center rounded-full border border-powder bg-white text-navy">
                      <Code2 className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-2 flex items-center gap-3">
        <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label={copy.prev} className={arrow}>
          <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
        </button>
        <div aria-hidden="true" className="h-1 flex-1 overflow-hidden rounded-full bg-powder/60">
          <div className="h-full rounded-full bg-royal transition-[width] duration-300" style={{ width: `${((index + 1) / items.length) * 100}%` }} />
        </div>
        <span dir="ltr" className="font-mono-tabular text-xs text-navy">
          {pad(index + 1)} / {pad(items.length)}
        </span>
        <button type="button" onClick={() => go(index + 1)} disabled={index === items.length - 1} aria-label={copy.next} className={arrow}>
          <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
