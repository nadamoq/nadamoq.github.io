import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { ArrowUp, Linkedin } from 'lucide-react';
import { useLanguage } from '../i18n';
import { CONTACT } from '../lib/contact';
import ConsentBanner from './ConsentBanner';
import LikeButton from './LikeButton';

/** Show the back-to-top button once the visitor has scrolled this many pixels down */
const SHOW_AFTER = 400;

/**
 * Floating buttons fixed to the bottom corner of every page: the like heart at the very bottom (only
 * when Firebase is set up), above it a LinkedIn button, and above that a back-to-top button that
 * appears after the visitor scrolls down.
 */
export default function FloatingActions({ linkedin = true }: { linkedin?: boolean }) {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > SHOW_AFTER);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toTop = () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });

  return (
    <div className="pointer-events-none fixed bottom-3 end-3 z-40 flex flex-col items-center gap-2 sm:bottom-5 sm:end-5 sm:gap-3">
      <div
        className={`flex flex-col items-center gap-3 transition-all duration-300 ${
          showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={toTop}
          aria-label={t.footer.toTop}
          title={t.footer.toTop}
          tabIndex={showTop ? 0 : -1}
          className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full bg-white text-navy shadow-warm transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {linkedin && CONTACT.linkedin && (
        <a
          href={CONTACT.linkedin}
          target="_blank"
          rel="noreferrer"
          aria-label="LinkedIn"
          title="LinkedIn"
          className="pointer-events-auto hidden h-12 w-12 place-items-center rounded-full bg-royal sm:grid text-white shadow-warm transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          <Linkedin className="h-5 w-5" aria-hidden="true" />
        </a>
      )}
      <LikeButton />
      <ConsentBanner />
    </div>
  );
}
