import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Award, MapPin } from 'lucide-react';
import { useLanguage, type ExperienceItem } from '../i18n';
import { EXPERIENCE_PAGE, PROJECTS_PAGE, localHref } from '../lib/paths';
import { DegreeCertificateButton } from './DegreeCertificate';
import JourneyPanel from './JourneyPanel';

/** How many jobs the home page shows; the rest are on the experience page. The degree always closes the line. */
const VISIBLE = 4;

const SETTLE = [0.22, 1, 0.36, 1] as const;

/** The year a period ends in: "Sep 2026 – Present" -> 2026, "2021" -> 2021 */
function yearOf(period: string): string {
  const years = period.match(/\d{4}/g);
  return years ? years[years.length - 1] : '';
}

/** Where the line runs: the middle on wide screens, the start edge on phones */
const RAIL = 'start-[11px] md:left-1/2 md:start-auto';

/**
 * History as a vertical timeline. A line runs down the middle and fills with light as the visitor
 * scrolls, with a glowing head. Each step is a small card that slides in from its own side (they
 * alternate), a dot on the line lights up beside it, and a big faint year sits on the empty side.
 * On phones the line moves to the edge and the cards stack on one side. The degree closes the line
 * as a wide card. On the home page it shows the latest jobs, and a button on the line leads to the
 * experience page, which passes `full`: every job with its description, tech list and projects, and
 * the degree with its graduation project. With reduced motion nothing moves.
 */
export default function ExperienceTimeline({ full = false }: { full?: boolean }) {
  const { t, lang } = useLanguage();
  const copy = t.experience;
  const edu = t.education;
  const reduce = useReducedMotion();
  const isRtl = lang === 'ar';
  const listRef = useRef<HTMLOListElement>(null);

  // The line fills as the list scrolls through the screen (a copy of the progress, as elsewhere)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 60%'] });
  const fill = useMotionValue(reduce ? 1 : 0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (!reduce) fill.set(v);
  });
  useEffect(() => {
    fill.set(reduce ? 1 : scrollYProgress.get());
  }, [fill, scrollYProgress, reduce]);
  const headTop = useTransform(fill, (v) => `${v * 100}%`);

  const jobs = full ? copy.items : copy.items.slice(0, VISIBLE);
  const hasMore = !full && copy.items.length > VISIBLE;
  const pct = Math.min(100, Math.max(0, Number.parseFloat(edu.gpa) || 0));

  // A card slides in from the side it sits on. The first column is the start side, which is the
  // right one in Arabic.
  const fromX = (onStart: boolean) => (onStart ? (isRtl ? 70 : -70) : isRtl ? -70 : 70);

  const dot = (
    <motion.span
      aria-hidden="true"
      initial={reduce ? false : { scale: 0.4, backgroundColor: '#15236b', borderColor: '#5568b8' }}
      whileInView={{ scale: 1, backgroundColor: '#4169e1', borderColor: '#9fb8ff' }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="absolute start-[5px] top-6 z-10 h-3.5 w-3.5 rounded-full border-2 shadow-[0_0_14px_rgba(65,105,225,0.8)] md:left-1/2 md:start-auto md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
    />
  );

  const card = (item: ExperienceItem) => (
    <>
      <p className="font-mono-tabular text-[11px] font-semibold text-powder md:text-xs">{item.period}</p>
      <h3 className="mt-1 text-base leading-snug font-bold text-white md:mt-1.5 md:text-xl">{item.role}</h3>
      <p className="mt-0.5 text-[13px] font-semibold text-royal-light md:mt-1 md:text-sm">{item.org}</p>
      {/* The description is for the experience page; the home timeline stays short */}
      {full && <p className="mt-1.5 text-[13px] leading-relaxed text-ice/70 md:mt-2.5 md:text-sm">{item.text}</p>}
      {full && item.projects && (
        <ul className="mt-2.5 space-y-1.5 border-s border-sand/40 ps-3">
          {item.projects.map((p) => (
            <li key={p.name} className="text-[13px] leading-relaxed text-ice/70">
              <span className="font-semibold text-white">{p.name}</span> — {p.text}
            </li>
          ))}
        </ul>
      )}
      {full && (
        <p dir="ltr" className="font-mono-tabular mt-2.5 text-[11px] leading-relaxed text-powder/80 rtl:text-right">
          {item.stack.join(' · ')}
        </p>
      )}
    </>
  );

  return (
    <JourneyPanel id="experience" heading={full ? 'h1' : 'h2'}>
      <div className="relative mt-6 sm:mt-8">
        {/* The line and its fill */}
        <div aria-hidden="true" className={`absolute inset-y-0 w-px bg-white/12 ${RAIL}`}>
          <motion.div style={{ scaleY: fill }} className="absolute inset-0 origin-top bg-[linear-gradient(to_bottom,#4169e1,#9fb8ff)] shadow-[0_0_12px_rgba(159,184,255,0.7)]" />
          {!reduce && (
            <motion.span
              style={{ top: headTop }}
              className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f6e3d6] shadow-[0_0_18px_6px_rgba(213,168,141,0.65)]"
            />
          )}
        </div>

        <ol ref={listRef} className="relative space-y-4 md:space-y-5">
          {jobs.map((item, i) => {
            const onStart = i % 2 === 0;
            const year = yearOf(item.period);
            const showYear = i === 0 || year !== yearOf(jobs[i - 1].period);
            return (
              <li key={`${item.period}-${item.role}`} className={`relative ps-9 md:grid md:grid-cols-[minmax(0,1fr)_56px_minmax(0,1fr)] md:items-center md:ps-0 ${i > 0 ? (full ? 'md:-mt-32' : 'md:-mt-10') : ''}`}>
                {dot}
                {showYear && (
                  <>
                    <span
                      aria-hidden="true"
                      className="font-mono-tabular pointer-events-none absolute end-0 top-0 text-5xl leading-none font-bold text-sand/[0.14] select-none md:hidden"
                    >
                      {year}
                    </span>
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none hidden select-none place-items-center md:row-start-1 md:grid ${
                        onStart ? 'md:col-start-3' : 'md:col-start-1'
                      }`}
                    >
                      <span className="font-mono-tabular text-[6rem] leading-none font-bold text-sand/[0.14]">{year}</span>
                    </div>
                  </>
                )}
                <motion.article
                  initial={reduce ? false : { opacity: 0, x: fromX(onStart), filter: 'blur(6px)' }}
                  whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.9, ease: SETTLE }}
                  className={`relative rounded-[20px] border bg-white/[0.05] p-4 md:rounded-[24px] md:p-6 md:row-start-1 ${
                    onStart ? 'md:col-start-1' : 'md:col-start-3'
                  } ${item.current ? 'border-royal-light/35' : 'border-white/10'}`}
                >
                  {card(item)}
                </motion.article>
              </li>
            );
          })}

          {hasMore && (
            <li className="relative ps-9 md:flex md:justify-center md:ps-0">
              <a
                href={localHref(EXPERIENCE_PAGE)}
                className="relative z-10 inline-flex items-center gap-3 rounded-full border border-white/20 bg-ink py-2 ps-5 pe-2 text-sm font-semibold text-white transition-colors hover:border-royal-light/50 hover:bg-[#1b2a85] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-royal-light"
              >
                <span>{copy.showAll}</span>
                <span className="grid h-8 w-8 place-items-center rounded-full bg-royal">
                  <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                </span>
              </a>
            </li>
          )}

          {/* The degree: a wide card that closes the line */}
          <li id="education" className="relative scroll-mt-24 ps-9 md:ps-0">
            {dot}
            {full ? (
              <motion.article
                initial={reduce ? false : { opacity: 0, y: 50, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.9, ease: SETTLE }}
                className="relative mx-auto max-w-[620px] rounded-[22px] border border-royal-light/35 bg-[#111b5e] p-4 md:mt-3 md:p-5"
              >
                <p className="font-mono-tabular text-[11px] font-semibold text-powder rtl:text-right" dir="ltr">
                  {edu.period}
                </p>
                <h3 className="mt-1 text-lg leading-snug font-bold text-white">{edu.degree}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-[13px] text-[#f0d6c6]">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  {edu.honors}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span className="font-semibold text-royal-light">{edu.school}</span>
                  <span className="inline-flex items-center gap-1 text-ice/70">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {edu.place}
                  </span>
                </div>

                <div className="mt-3 grid gap-3 md:grid-cols-2 md:items-center">
                  <div>
                    <p className="flex items-baseline justify-between text-sm text-ice/75">
                      <span>{edu.gpaLabel}</span>
                      <span className="font-mono-tabular" dir="ltr">
                        <span className="text-lg font-bold text-white">{edu.gpa}</span> / 100
                      </span>
                    </p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                      <motion.div
                        initial={reduce ? false : { scaleX: 0 }}
                        whileInView={{ scaleX: pct / 100 }}
                        viewport={{ once: true, amount: 0.6 }}
                        transition={{ duration: 1.6, ease: 'easeOut', delay: 0.3 }}
                        className="h-full origin-left rounded-full bg-[linear-gradient(90deg,#9fb8ff,var(--color-sand))] rtl:origin-right"
                      />
                    </div>
                  </div>
                  {edu.projects[0] && (
                    <p className="text-sm leading-relaxed text-ice/75">
                      <span className="font-mono-tabular font-bold text-white">{edu.projects[0].name}</span>{' '}
                      <span className="text-ice/50">({edu.projects[0].tag})</span>{' '}
                      <a href={localHref(PROJECTS_PAGE)} className="inline-block py-1 font-semibold text-royal-light hover:underline">
                        {edu.seeProject}
                      </a>
                    </p>
                  )}
                </div>
                {edu.projects[0] && (
                  <p className="mt-3 border-t border-white/10 pt-3 text-sm leading-relaxed text-ice/75">{edu.projects[0].text}</p>
                )}
                <div className="mt-3 flex justify-start border-t border-white/10 pt-3">
                  <DegreeCertificateButton />
                </div>
              </motion.article>
            ) : (
              <motion.article
                initial={reduce ? false : { opacity: 0, y: 50, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.9, ease: SETTLE }}
                className="relative z-20 mx-auto max-w-[520px] rounded-[18px] border border-royal-light/35 bg-[#111b5e] px-4 py-3 md:mt-3"
              >
                <h3 className="text-base leading-snug font-bold text-white">{edu.degree}</h3>
                <p className="mt-1 text-[13px] text-royal-light">
                  {edu.school} · <span dir="ltr">{edu.period}</span>
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13px] text-[#f0d6c6]">
                    {edu.gpaLabel} <span className="font-mono-tabular font-bold text-white" dir="ltr">{edu.gpa} / 100</span>
                  </p>
                  <DegreeCertificateButton />
                </div>
              </motion.article>
            )}
          </li>
        </ol>
      </div>
    </JourneyPanel>
  );
}
