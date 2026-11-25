import { motion, useReducedMotion } from 'motion/react';
import { useLanguage } from '../i18n';
import { SKILL_GROUPS } from '../lib/skills';
import Hl from './Hl';
import SkillsBackdrop from './SkillsBackdrop';

/** A small, plain section: one card with a row per group of tools, and the spoken languages last */
export default function Skills() {
  const { t } = useLanguage();
  const copy = t.skills;
  const reduce = useReducedMotion();

  const rows = [
    ...SKILL_GROUPS.map((g) => ({ title: copy.groups[g.id], items: g.skills, latin: true })),
    { title: copy.spokenLabel, items: copy.spoken, latin: false },
  ];

  return (
    <section id="skills" aria-labelledby="skills-title" className="relative w-full overflow-clip bg-cream px-5 py-24 sm:px-6 sm:py-28">
      <SkillsBackdrop />
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative mx-auto max-w-[760px]"
      >
        <h2 id="skills-title" className="hero-display text-center text-xl font-bold text-navy sm:text-2xl">
          <Hl text={copy.title} />
        </h2>
        <dl className="mt-5 divide-y divide-powder/50 rounded-[20px] border border-powder/70 bg-white/85 px-4 shadow-[0_18px_44px_-18px_rgba(213,168,141,0.75)] backdrop-blur-[3px] sm:px-6">
          {rows.map((row, i) => (
            <motion.div
              key={row.title}
              initial={reduce ? false : { opacity: 0, x: 22 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: 'easeOut' }}
              className="py-3 sm:grid sm:grid-cols-[96px_1fr] sm:items-baseline sm:gap-4">
              <dt className="text-[13px] font-bold text-royal">{row.title}</dt>
              <dd
                dir={row.latin ? 'ltr' : undefined}
                className={`mt-1 text-sm leading-relaxed text-navy sm:mt-0 ${row.latin ? 'rtl:text-right' : ''}`}
              >
                {row.items.join(row.latin ? ', ' : '، ')}
              </dd>
            </motion.div>
          ))}
        </dl>
      </motion.div>
    </section>
  );
}
