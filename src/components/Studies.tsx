import { type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Award, GraduationCap } from 'lucide-react';
import { useLanguage } from '../i18n';
import { projectHref, localHref } from '../lib/paths';
import { DegreeCertificateThumb } from './DegreeCertificate';
import Hl from './Hl';

const card = 'rounded-[22px] border border-powder/70 bg-white shadow-[0_8px_24px_rgba(213,168,141,0.18)]';
const heading = 'hero-display text-center text-2xl font-bold text-navy sm:text-3xl';

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** The degree as one wide card, and the certificates under it. On the About and experience pages. */
export default function Studies() {
  const { t } = useLanguage();
  const copy = t.about;
  const edu = t.education;
  const project = edu.projects[0];

  return (
    <section id="certificates" aria-labelledby="certificates-title" className="scroll-mt-24 pt-14">
      <h2 id="certificates-title" className={heading}>
        <Hl text={copy.certificatesTitle} />
      </h2>

      <Reveal className="mt-8 grid gap-5 rounded-[22px] bg-ink p-6 text-white shadow-warm-lg md:grid-cols-[1fr_auto] md:items-center sm:p-8">
        <div>
          <p className="flex items-center gap-2 text-sm leading-relaxed text-royal-light">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
            {edu.school} · <span dir="ltr">{edu.period}</span>
          </p>
          <h3 className="mt-4 text-xl leading-relaxed font-bold sm:text-2xl sm:leading-relaxed">{edu.degree}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#f0d6c6]">{edu.honors}</p>
          {project && (
            <>
              <p className="mt-5 max-w-[60ch] text-sm leading-[2.15] text-ice/80">
                <span className="font-bold text-white">{project.name}</span> ({project.tag}): {project.text}
              </p>
              <a href={localHref(projectHref('upclinic'))} className="mt-3 inline-flex items-center gap-1.5 py-1.5 text-sm font-semibold text-royal-light hover:underline">
                {edu.seeProject}
                <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
              </a>
            </>
          )}
        </div>
        <div className="flex flex-col items-center gap-3 md:items-stretch">
          <p className="rounded-2xl border border-white/15 bg-white/5 px-8 py-5 text-center">
            <span dir="ltr" className="font-mono-tabular block text-4xl font-bold">{edu.gpa}</span>
            <span className="text-xs text-ice/70">{edu.gpaLabel}</span>
          </p>
          <DegreeCertificateThumb />
        </div>
      </Reveal>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {copy.certificates.map((c, i) => (
          <li key={c.name}>
            <Reveal delay={(i % 3) * 0.1} className={`flex h-full gap-3 p-4 ${card}`}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sand/20 text-navy">
                <Award className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm leading-snug font-bold text-navy">{c.name}</span>
                <span className="mt-1 block text-[13px] text-muted">{c.issuer}</span>
                {c.year && <span dir="ltr" className="font-mono-tabular mt-1 block text-xs text-royal rtl:text-right">{c.year}</span>}
              </span>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
