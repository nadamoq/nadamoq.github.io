import { type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Github, Mail } from 'lucide-react';
import Header from './components/Header';
import Contact from './components/Contact';
import Footer from './components/Footer';
import FloatingActions from './components/FloatingActions';
import Sparkles from './components/Sparkles';
import Portrait from './components/Portrait';
import Hl from './components/Hl';
import Studies from './components/Studies';
import { useLanguage } from './i18n';
import { CONTACT } from './lib/contact';
import { CONTACT_PAGE, EXPERIENCE_PAGE, PROJECTS_PAGE, localHref } from './lib/paths';
import { useScrollToHash } from './lib/useScrollToHash';

const SETTLE = [0.22, 1, 0.36, 1] as const;
const card = 'rounded-[22px] border border-powder/70 bg-white shadow-[0_8px_24px_rgba(213,168,141,0.18)]';
const heading = 'hero-display text-center text-2xl font-bold text-navy sm:text-3xl';

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: SETTLE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * The "About me" page, served at /about/ (see about/index.html): who I am with my photo, my story
 * with a few quick facts, then the degree and certificates. The experience has its own page.
 */
export default function AboutPage() {
  const { t } = useLanguage();
  const copy = t.about;
  useScrollToHash();

  return (
    <>
      <Header page="about" />
      <main className="relative w-full overflow-clip bg-cream px-5 pt-24 pb-6 sm:px-6 sm:pt-32">
        <Sparkles tone="light" />
        <div className="relative mx-auto max-w-[960px]">
          {/* Who I am */}
          <Reveal className={`grid items-center gap-6 p-5 sm:p-8 md:grid-cols-[300px_1fr] md:gap-10 ${card}`}>
            <Portrait className="mx-auto w-full max-w-[300px]" />
            <div className="text-center md:text-start">
              <h1 className="hero-display text-3xl font-bold text-navy sm:text-4xl">{t.name}</h1>
              <p className="mt-1 text-sm font-semibold text-royal sm:text-base">{copy.jobTitle}</p>
              {copy.summary.split('\n').map((paragraph, i) => (
                <p key={paragraph} className={`${i === 0 ? 'mt-4' : 'mt-3'} text-base leading-loose text-muted`}>
                  {paragraph}
                </p>
              ))}
              <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
                <a href={localHref(CONTACT_PAGE)} className="inline-flex h-11 items-center gap-2 rounded-full bg-navy px-6 text-sm font-semibold text-white hover:bg-royal">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  {copy.contact}
                </a>
                <a href={CONTACT.github} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full border border-powder bg-white px-6 text-sm font-semibold text-navy hover:border-navy/40">
                  <Github className="h-4 w-4" aria-hidden="true" />
                  GitHub
                </a>
              </div>
            </div>
          </Reveal>

          <nav aria-label={t.navLabel} className="mt-6 flex justify-center gap-2">
            {(['story', 'experience', 'certificates'] as const).map((id) => (
              <a key={id} href={id === 'experience' ? localHref(EXPERIENCE_PAGE) : `#${id}`} className="rounded-full border border-powder bg-white/80 px-4 py-2 text-sm font-semibold text-navy hover:border-navy/40 hover:bg-white">
                {copy.jump[id]}
              </a>
            ))}
          </nav>

          <section id="story" aria-labelledby="story-title" className="scroll-mt-24 pt-14">
            <h2 id="story-title" className={heading}>
              <Hl text={copy.storyTitle} />
            </h2>
            <Reveal className={`mt-8 p-6 sm:p-10 ${card}`}>
              <div className="space-y-5">
                {copy.story.map((paragraph) => (
                  <p key={paragraph} className="text-base leading-loose text-muted sm:text-lg sm:leading-loose">
                    {paragraph}
                  </p>
                ))}
              </div>

              <h3 className="mt-8 border-t border-powder/60 pt-6 text-lg font-bold text-navy">{copy.factsTitle}</h3>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {copy.facts.map((fact) => (
                  <div key={fact.label} className="rounded-2xl bg-cream px-4 py-3">
                    <dt className="text-xs text-muted">{fact.label}</dt>
                    <dd className="mt-1 text-sm leading-relaxed font-bold text-navy">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </section>

          <Studies />
        </div>
      </main>
      <Contact projectsHref={localHref(PROJECTS_PAGE)} blendTop />
      <FloatingActions />
      <Footer />
    </>
  );
}
