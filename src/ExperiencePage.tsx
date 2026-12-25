import { motion, useReducedMotion } from 'motion/react';
import Header from './components/Header';
import Contact from './components/Contact';
import Footer from './components/Footer';
import FloatingActions from './components/FloatingActions';
import Sparkles from './components/Sparkles';
import Studies from './components/Studies';
import Hl from './components/Hl';
import { useLanguage } from './i18n';
import { PROJECTS_PAGE, localHref } from './lib/paths';
import { useScrollToHash } from './lib/useScrollToHash';

/**
 * The experience page, served at /experience/ (see experience/index.html): the roles as a calm list
 * along a thin line, newest first, and right under them the degree and certificates, the same
 * section as on the About page.
 */
export default function ExperiencePage() {
  const { t } = useLanguage();
  const copy = t.experiencePage;
  const reduce = useReducedMotion();
  useScrollToHash();

  return (
    <>
      <Header page="experience" />
      <main className="relative w-full overflow-clip bg-cream px-5 pt-28 pb-6 sm:px-6 sm:pt-36">
        <Sparkles tone="light" />
        <div className="relative mx-auto max-w-[960px]">
          <header className="text-center">
            <h1 className="hero-display text-2xl font-bold text-navy sm:text-3xl">
              <Hl text={copy.title} />
            </h1>
            <p className="mt-2 text-sm leading-loose text-muted sm:text-base">{copy.intro}</p>
          </header>

          <ol className="mt-10 space-y-4">
            {t.experience.items.map((item) => (
              <motion.li
                key={`${item.period}-${item.role}`}
                initial={reduce ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="relative ps-7 sm:ps-9"
              >
                {/* A soft line joins the dots; a role still going on has a hijab-colored one */}
                <span aria-hidden="true" className="absolute start-[5px] top-8 -bottom-12 w-px bg-powder/80 [li:last-child>&]:hidden" />
                <span
                  aria-hidden="true"
                  className={`absolute start-0 top-7 h-[11px] w-[11px] rounded-full ring-4 ring-cream ${item.current ? 'bg-sand' : 'bg-powder'}`}
                />
                <article className="rounded-[22px] border border-powder/50 bg-white/80 p-5 shadow-[0_8px_24px_rgba(213,168,141,0.14)] sm:p-6">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <h2 className="text-lg leading-snug font-bold text-navy">{item.role}</h2>
                    <p className="font-mono-tabular shrink-0 text-xs text-muted">{item.period}</p>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-royal">{item.org}</p>
                  <p className="mt-3 text-sm leading-loose text-muted">{item.text}</p>
                  <p dir="ltr" className="font-mono-tabular mt-3 text-[11px] leading-relaxed text-muted rtl:text-right">
                    {item.stack.join(' · ')}
                  </p>
                </article>
              </motion.li>
            ))}
          </ol>

          <Studies />
        </div>
      </main>
      <Contact projectsHref={localHref(PROJECTS_PAGE)} blendTop />
      <FloatingActions />
      <Footer />
    </>
  );
}
