import { useRef, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../i18n';
import { usePanelRise } from '../lib/usePanelRise';
import Hl from './Hl';
import Sparkles from './Sparkles';

/**
 * The dark band the history sections sit in: a section on the cream page with an ink panel that
 * rises in as it scrolls into view, and the heading (with an optional small tag beside it).
 */
export default function JourneyPanel({
  id,
  tag,
  heading: Heading = 'h2',
  children,
}: {
  id: string;
  tag?: string;
  /** h1 when the panel is the top of its own page */
  heading?: 'h1' | 'h2';
  children: ReactNode;
}) {
  const { t } = useLanguage();
  const copy = t.experience;
  const ref = useRef<HTMLElement>(null);
  const style = usePanelRise(ref);

  return (
    <section ref={ref} id={id} aria-labelledby={`${id}-title`} className="relative w-full overflow-x-clip bg-cream px-2 pb-2 sm:px-4 sm:pb-4">
      <motion.div style={style} className="relative overflow-hidden rounded-[28px] bg-ink px-5 py-10 sm:rounded-[40px] sm:px-6 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-[14%] top-[6%] h-[70svh] w-[70svh] rounded-full bg-[radial-gradient(closest-side,rgba(213,168,141,0.22),transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -start-[18%] bottom-[4%] h-[80svh] w-[80svh] rounded-full bg-[radial-gradient(closest-side,rgba(65,105,225,0.22),transparent)]"
        />

        <Sparkles tone="dark" />
        <div className="relative mx-auto max-w-[1120px]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Heading id={`${id}-title`} className="hero-display text-xl leading-[1.25] font-bold text-white sm:text-3xl">
                <Hl text={copy.title} tone="dark" />
              </Heading>
              <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-ice/80 sm:text-base">{copy.intro}</p>
            </div>
            {tag && (
              <span className="font-mono-tabular rounded-full border border-sand/50 bg-sand/15 px-3 py-1.5 text-xs text-[#f0d6c6]">{tag}</span>
            )}
          </div>
          {children}
        </div>
      </motion.div>
    </section>
  );
}
