import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Code2, Expand, Mail, X } from 'lucide-react';
import Header from './components/Header';
import Contact from './components/Contact';
import Footer from './components/Footer';
import FloatingActions from './components/FloatingActions';
import Sparkles from './components/Sparkles';
import { ARTS, ArtFrame, LINKS, TABS } from './components/Projects';
import { useLanguage, type ProjectItem } from './i18n';
import { CONTACT_PAGE, PROJECTS_PAGE, projectHref, localHref } from './lib/paths';
import { PROJECT_DETAILS, type ProjectShotItem } from './lib/projectDetails';

const SETTLE = [0.22, 1, 0.36, 1] as const;
const card = 'rounded-[22px] border border-powder/70 bg-white shadow-[0_8px_24px_rgba(213,168,141,0.18)]';

/** One project's own page, served at /project/<project id>/ (see project/index.html) */
export default function ProjectPage({ id }: { id: string | null }) {
  const { t, lang } = useLanguage();
  const copy = t.projects;
  const index = copy.items.findIndex((p) => p.id === id);

  return (
    <>
      <Header page="projects" />
      <main className="relative w-full overflow-clip bg-cream px-5 pt-24 pb-14 sm:px-6 sm:pt-28">
        <Sparkles tone="light" />
        <div className="relative mx-auto max-w-[960px]">
          <a
            href={localHref(PROJECTS_PAGE)}
            className="inline-flex items-center gap-2 rounded-full border border-powder bg-white/80 px-4 py-2 text-sm font-semibold text-navy hover:border-navy/40 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
            {copy.detail.back}
          </a>
          {index < 0 ? (
            <h1 className="hero-display mt-10 text-2xl font-bold text-navy">{copy.detail.notFound}</h1>
          ) : (
            <Details items={copy.items} index={index} lang={lang} />
          )}
        </div>
      </main>
      <Contact projectsHref={localHref(PROJECTS_PAGE)} blendTop />
      <FloatingActions />
      <Footer />
    </>
  );
}

function Details({ items, index, lang }: { items: ProjectItem[]; index: number; lang: 'ar' | 'en' }) {
  const { t } = useLanguage();
  const copy = t.projects;
  const reduce = useReducedMotion();
  const p = items[index];
  const links = LINKS[p.id] ?? {};
  const extra = PROJECT_DETAILS[p.id];
  const features = extra?.features?.[lang] ?? [];
  const Art = ARTS[p.id];
  // The list wraps around, so there is always a project before and after
  const previous = items[(index - 1 + items.length) % items.length];
  const next = items[(index + 1) % items.length];

  const overviewParagraphs = extra?.overview?.[lang];
  const brand = extra?.brand;
  const architectureItems = extra?.architecture?.[lang];
  const stackGroups = extra?.stackGroups?.[lang];
  const valueParagraphs = extra?.value?.[lang];
  const [lightbox, setLightbox] = useState<{ src: string; title: string; caption?: string } | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const normalizedShots: ProjectShotItem[] = (extra?.shots ?? []).map((s, i) =>
    typeof s === 'string'
      ? { src: s, title: { ar: `${p.title} ${i + 1}`, en: `${p.title} ${i + 1}` }, layout: 'wide' }
      : s
  );
  const wideShots = normalizedShots.filter((s) => (s.layout ?? 'wide') === 'wide');
  const verticalShots = normalizedShots.filter((s) => s.layout === 'tall' || s.layout === 'poster');

  const facts = [
    { label: copy.yearLabel, value: p.year },
    { label: copy.roleLabel, value: p.role },
    { label: copy.detail.kind, value: p.kind },
    { label: extra?.result?.[lang].label ?? '', value: extra?.result?.[lang].value ?? '' },
  ].filter((f) => f.value);

  const reveal = {
    initial: reduce ? false : ({ opacity: 0, y: 30 } as const),
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.7, ease: SETTLE },
  };

  return (
    <article>
      <header className="mt-6 text-center">
        <h1 className="hero-display text-3xl leading-tight font-bold text-navy sm:text-5xl">{p.title}</h1>
        {extra?.tagline && (
          <p dir="ltr" className="font-editorial mt-2 text-base italic text-royal sm:text-lg">
            {extra.tagline}
          </p>
        )}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {links.live && (
            <a href={links.live} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-navy px-6 text-sm font-semibold text-white hover:bg-royal">
              {copy.live}
              <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
            </a>
          )}
          {links.code && (
            <a href={links.code} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full border border-powder bg-white px-6 text-sm font-semibold text-navy hover:border-navy/40">
              <Code2 className="h-4 w-4" aria-hidden="true" />
              {copy.code}
            </a>
          )}
          <a href={localHref(CONTACT_PAGE)} className="inline-flex h-11 items-center gap-2 rounded-full border border-sand bg-sand/15 px-6 text-sm font-semibold text-navy hover:bg-sand/30">
            <Mail className="h-4 w-4" aria-hidden="true" />
            {copy.detail.similar}
          </a>
        </div>
      </header>

      {/* The project's screen in a large window */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: SETTLE }}
        aria-hidden="true"
        dir="ltr"
        className="mt-8 overflow-hidden rounded-[18px] border-[6px] border-navy bg-white shadow-[0_28px_60px_-18px_rgba(213,168,141,0.8)] sm:rounded-[24px] sm:border-[10px]"
      >
        <div className="flex h-9 items-center gap-1.5 bg-cloud px-3">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff7a70]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#ffcd5c]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#5ccf7e]" />
          <span className="font-mono-tabular ms-3 truncate rounded-full bg-white px-3 py-0.5 text-[11px] text-muted">{TABS[p.id]}</span>
        </div>
        {links.image ? (
          <div className="relative aspect-[560/360] w-full overflow-hidden">
            <img src={links.image} alt={p.title} className="player-shot absolute inset-0 h-full w-full object-cover object-top" />
          </div>
        ) : (
          <ArtFrame>
            <Art />
          </ArtFrame>
        )}
      </motion.div>

      <dl className={`mt-6 grid gap-px overflow-hidden bg-powder/60 sm:grid-flow-col sm:auto-cols-fr ${card}`}>
        {facts.map((f) => (
          <div key={f.label} className="bg-white px-5 py-4">
            <dt className="text-[12px] text-muted">{f.label}</dt>
            <dd className="mt-1 text-sm font-bold text-navy">{f.value}</dd>
          </div>
        ))}
      </dl>

      <motion.section {...reveal} className={`mt-5 p-5 sm:p-7 ${card}`}>
        <h2 className="hero-display text-xl font-bold text-navy">{copy.detail.overview}</h2>
        {overviewParagraphs && overviewParagraphs.length > 0 ? (
          <div className="mt-3 space-y-3">
            {overviewParagraphs.map((paragraph) => (
              <p key={paragraph} className="text-base leading-loose text-muted">
                {paragraph}
              </p>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-base leading-loose text-muted">{p.text}</p>
        )}
        {p.highlights.length > 0 && (
          <ul className="mt-5 grid gap-2 border-t border-powder/50 pt-4 sm:grid-cols-2">
            {p.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-sm text-navy">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-royal" strokeWidth={3} aria-hidden="true" />
                {h}
              </li>
            ))}
          </ul>
        )}
      </motion.section>

      {brand && (
        <motion.section
          {...reveal}
          className="relative mt-8 overflow-hidden rounded-[24px] bg-navy p-5 text-white shadow-[0_24px_56px_-18px_rgba(21,35,107,0.45)] sm:p-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 end-0 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(65,105,225,0.32),transparent)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 start-0 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(159,184,255,0.18),transparent)]"
          />
          <div className="relative grid gap-6 md:grid-cols-[200px_1fr] md:items-center md:gap-8">
            <button
              type="button"
              onClick={() => setLightbox({ src: brand.logo, title: brand.title[lang], caption: brand.text[lang] })}
              aria-label={brand.title[lang]}
              className="group relative mx-auto aspect-[4/5] w-44 overflow-hidden rounded-[20px] bg-black ring-1 ring-white/15 transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:mx-0 md:w-full"
            >
              <img
                src={brand.logo}
                alt={`${p.title} logo`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain p-3"
              />
              {brand.hideCornerMark && (
                <span aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 h-9 w-9 bg-black" />
              )}
            </button>

            <div className="min-w-0">
              <h2 className="hero-display text-xl font-bold text-white sm:text-2xl">{brand.title[lang]}</h2>

              {brand.formula && brand.formula.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-white/14 py-3.5">
                  {brand.formula.map((part, i) => (
                    <div key={part.token} className="flex items-center gap-4">
                      {i > 0 && (
                        <span aria-hidden="true" className="font-mono-tabular text-lg font-bold text-royal-light">
                          {i === brand.formula!.length - 1 ? '=' : '+'}
                        </span>
                      )}
                      <div>
                        <span dir="ltr" className="font-editorial block text-xl font-semibold text-white sm:text-2xl">
                          {part.token}
                        </span>
                        <span className="mt-0.5 block text-xs text-ice/80">{part.meaning[lang]}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="mt-4 max-w-[60ch] text-sm leading-loose text-ice sm:text-base">{brand.text[lang]}</p>
            </div>
          </div>
        </motion.section>
      )}

      {features.length > 0 && (
        <motion.section {...reveal} className="mt-8">
          <h2 className="hero-display text-xl font-bold text-navy">{copy.detail.features}</h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2">
            {features.map((f, i) => {
              const isRich = typeof f !== 'string';
              return (
                <li key={isRich ? f.title : f} className={`flex items-start gap-3 p-4 sm:p-5 ${card}`}>
                  <span dir="ltr" className="font-mono-tabular shrink-0 text-lg leading-snug font-bold text-royal">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {isRich ? (
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold leading-snug text-navy sm:text-base">{f.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.text}</p>
                    </div>
                  ) : (
                    <span className="text-sm leading-relaxed text-navy">{f}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </motion.section>
      )}

      {normalizedShots.length > 0 && (
        <motion.section {...reveal} className="mt-8">
          <h2 className="hero-display text-xl font-bold text-navy">{copy.detail.shots}</h2>

          {wideShots.length > 0 && (
            <div className={`mt-4 grid gap-4 ${wideShots.length > 1 ? 'sm:grid-cols-2' : ''}`}>
              {wideShots.map((shot) => {
                const title = shot.title[lang];
                const caption = shot.caption?.[lang];
                return (
                  <figure key={shot.src} className={`group overflow-hidden ${card} ${shot.featured ? 'sm:col-span-2' : ''}`}>
                    <button
                      type="button"
                      onClick={() => setLightbox({ src: shot.src, title, caption })}
                      className="block w-full text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-navy"
                    >
                      <div dir="ltr" className="flex h-8 items-center gap-1.5 bg-cloud px-3">
                        <span className="h-2 w-2 rounded-full bg-[#ff7a70]" />
                        <span className="h-2 w-2 rounded-full bg-[#ffcd5c]" />
                        <span className="h-2 w-2 rounded-full bg-[#5ccf7e]" />
                        {shot.tab && (
                          <span className="font-mono-tabular ms-2 truncate text-[10px] text-muted">{shot.tab}</span>
                        )}
                        <Expand className="ms-auto h-3.5 w-3.5 shrink-0 text-muted transition-colors group-hover:text-navy" aria-hidden="true" />
                      </div>
                      <div className={`relative w-full overflow-hidden bg-mist ${shot.aspect === 'landscape' ? 'aspect-[16/10]' : 'aspect-[1892/903]'}`}>
                        <img
                          src={shot.src}
                          alt={title}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className={`h-full w-full object-cover object-top transition-transform duration-500 ${
                            shot.scroll ? 'player-shot' : 'group-hover:scale-[1.02] motion-reduce:transform-none'
                          }`}
                        />
                      </div>
                    </button>
                    <figcaption className="border-t border-powder/50 px-4 py-3.5 sm:px-5">
                      <h3 className="text-sm font-bold text-navy">{title}</h3>
                      {caption && <p className="mt-1 text-xs leading-relaxed text-muted sm:text-[13px]">{caption}</p>}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          )}

          {verticalShots.length > 0 && (
            <div className={`mt-4 grid gap-4 ${verticalShots.length > 1 ? 'sm:grid-cols-2' : ''}`}>
              {verticalShots.map((shot) => {
                const title = shot.title[lang];
                const caption = shot.caption?.[lang];
                const isPoster = shot.layout === 'poster';
                return (
                  <figure key={shot.src} className={`group flex flex-col overflow-hidden ${card}`}>
                    <button
                      type="button"
                      onClick={() => setLightbox({ src: shot.src, title, caption })}
                      className="flex flex-col w-full text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-navy"
                    >
                      {!isPoster && (
                        <div dir="ltr" className="flex h-8 w-full items-center gap-1.5 bg-cloud px-3">
                          <span className="h-2 w-2 rounded-full bg-[#ff7a70]" />
                          <span className="h-2 w-2 rounded-full bg-[#ffcd5c]" />
                          <span className="h-2 w-2 rounded-full bg-[#5ccf7e]" />
                          {shot.tab && (
                            <span className="font-mono-tabular ms-2 truncate text-[10px] text-muted">{shot.tab}</span>
                          )}
                          <Expand className="ms-auto h-3.5 w-3.5 shrink-0 text-muted transition-colors group-hover:text-navy" aria-hidden="true" />
                        </div>
                      )}
                      <div className={`relative w-full overflow-hidden ${isPoster ? 'aspect-[4/5] bg-[#0b1026]' : 'aspect-[4/5] bg-mist'}`}>
                        <img
                          src={shot.src}
                          alt={title}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className={`absolute inset-0 h-full w-full ${
                            isPoster
                              ? 'object-contain p-2 transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transform-none'
                              : shot.scroll
                                ? 'player-shot object-cover object-top'
                                : 'object-cover object-top'
                          }`}
                        />
                        {isPoster && (
                          <span
                            aria-hidden="true"
                            className="absolute end-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-navy shadow-sm transition-transform group-hover:scale-105"
                          >
                            <Expand className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                    </button>
                    <figcaption className="mt-auto border-t border-powder/50 px-4 py-3.5 sm:px-5">
                      <h3 className="text-sm font-bold text-navy">{title}</h3>
                      {caption && <p className="mt-1 text-xs leading-relaxed text-muted sm:text-[13px]">{caption}</p>}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          )}
        </motion.section>
      )}

      {architectureItems && architectureItems.length > 0 && (
        <motion.section {...reveal} className="mt-8">
          <h2 className="hero-display text-xl font-bold text-navy">{copy.detail.architecture}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {architectureItems.map((item) => (
              <li key={item.title} className={`p-4 sm:p-5 ${card}`}>
                <h3 className="text-sm font-bold leading-snug text-navy sm:text-base">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.text}</p>
              </li>
            ))}
          </ul>
        </motion.section>
      )}

      <motion.section {...reveal} className="mt-8">
        <h2 className="hero-display text-xl font-bold text-navy">{copy.detail.stack}</h2>
        {stackGroups && stackGroups.length > 0 ? (
          <div
            className={`mt-4 grid gap-3 ${
              stackGroups.length <= 2
                ? 'sm:grid-cols-2'
                : stackGroups.length === 3
                  ? 'sm:grid-cols-3'
                  : stackGroups.length === 6
                    ? 'sm:grid-cols-2 lg:grid-cols-3'
                    : 'sm:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {stackGroups.map((group) => (
              <div key={group.category} className={`p-4 ${card}`}>
                <h3 dir="ltr" className="font-mono-tabular text-xs font-bold tracking-wide text-royal uppercase rtl:text-right">
                  {group.category}
                </h3>
                <ul className="mt-3 space-y-1.5">
                  {group.items.map((item) => (
                    <li key={item} dir="ltr" className="font-mono-tabular text-sm font-medium text-navy rtl:text-right">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {p.stack.map((s) => (
              <li key={s} dir="ltr" className="font-mono-tabular rounded-full border border-powder bg-white px-4 py-2 text-[13px] font-medium text-navy">
                {s}
              </li>
            ))}
          </ul>
        )}
      </motion.section>

      {valueParagraphs && valueParagraphs.length > 0 && (
        <motion.section {...reveal} className={`mt-8 p-5 sm:p-7 ${card}`}>
          <h2 className="hero-display text-xl font-bold text-navy">{copy.detail.value}</h2>
          <div className="mt-3 space-y-3">
            {valueParagraphs.map((paragraph) => (
              <p key={paragraph} className="text-base leading-loose text-muted">
                {paragraph}
              </p>
            ))}
          </div>
        </motion.section>
      )}

      <nav aria-label={copy.detail.more} className="mt-10 grid gap-3 sm:grid-cols-2">
        {[
          { project: previous, label: copy.prev, end: false },
          { project: next, label: copy.next, end: true },
        ].map(({ project, label, end }) => (
          <a
            key={label}
            href={localHref(projectHref(project.id))}
            className={`group p-5 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${card} ${end ? 'sm:text-end' : ''}`}
          >
            <span className={`flex items-center gap-2 text-xs text-muted ${end ? 'sm:justify-end' : ''}`}>
              {!end && <ArrowLeft className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden="true" />}
              {label}
              {end && <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden="true" />}
            </span>
            <span className="hero-display mt-1.5 block text-lg font-bold text-navy group-hover:text-royal">{project.title}</span>
            <span className="mt-0.5 block text-[13px] text-muted">{project.kind}</span>
          </a>
        ))}
      </nav>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lightbox.title}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy/85 p-4 backdrop-blur-sm sm:p-6"
          >
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: SETTLE }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90svh] w-full max-w-5xl flex-col overflow-hidden rounded-[22px] bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-powder/60 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-navy sm:text-base">{lightbox.title}</p>
                  {lightbox.caption && (
                    <p className="mt-0.5 text-xs leading-relaxed text-muted sm:text-[13px]">{lightbox.caption}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-powder text-navy transition-colors hover:bg-cloud focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="overflow-auto bg-[#0b1026] p-2 sm:p-4">
                <img
                  src={lightbox.src}
                  alt={lightbox.title}
                  referrerPolicy="no-referrer"
                  className="mx-auto max-h-[75svh] w-auto rounded-lg object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
