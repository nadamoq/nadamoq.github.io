import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Expand, FileCheck2, X } from 'lucide-react';
import { useLanguage } from '../i18n';

export const DEGREE_CERTIFICATE_SRC = '/assets/aistudio/___________________1__14bcac03.jpeg';

const SETTLE = [0.22, 1, 0.36, 1] as const;

function CertificateModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang } = useLanguage();
  const edu = t.education;
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={edu.degree}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/85 p-4 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22, ease: SETTLE }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90svh] w-full max-w-4xl flex-col overflow-hidden rounded-[22px] bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-powder/60 px-5 py-3.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-navy sm:text-base">{edu.degree}</p>
                <p className="mt-0.5 text-xs text-muted sm:text-[13px]">
                  {edu.school} · {edu.honors}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-powder text-navy transition-colors hover:bg-cloud focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="overflow-auto bg-[#0b1026] p-2 sm:p-4">
              <img
                src={DEGREE_CERTIFICATE_SRC}
                alt={`${edu.degree} — ${edu.school}`}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[75svh] w-auto rounded-lg bg-white object-contain"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

/** Framed thumbnail preview used inside the dark degree card on About & Experience pages */
export function DegreeCertificateThumb() {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const label = lang === 'ar' ? 'عرض الشهادة الجامعية' : 'View degree certificate';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
        className="group relative mx-auto block w-full max-w-[200px] overflow-hidden rounded-xl border border-white/20 bg-white p-1.5 shadow-md transition-transform hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-cream">
          <img
            src={DEGREE_CERTIFICATE_SRC}
            alt={label}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transform-none"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center bg-navy/0 transition-colors group-hover:bg-navy/35"
          >
            <span className="grid h-8 w-8 scale-90 place-items-center rounded-full bg-white/95 text-navy opacity-0 shadow-sm transition-all group-hover:scale-100 group-hover:opacity-100">
              <Expand className="h-3.5 w-3.5" />
            </span>
          </span>
        </div>
        <span className="mt-1.5 flex items-center justify-center gap-1 pb-0.5 text-[11px] font-semibold text-navy">
          <FileCheck2 className="h-3.5 w-3.5 text-royal" aria-hidden="true" />
          {lang === 'ar' ? 'عرض الشهادة' : 'View certificate'}
        </span>
      </button>
      <CertificateModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** Compact pill trigger for the homepage timeline degree card */
export function DegreeCertificateButton() {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:border-royal-light hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <FileCheck2 className="h-3.5 w-3.5 text-royal-light" aria-hidden="true" />
        {lang === 'ar' ? 'عرض الشهادة الجامعية' : 'View degree certificate'}
      </button>
      <CertificateModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
