import { useState } from 'react';
import { useLanguage } from '../i18n';
import { ANALYTICS_ENABLED, analyticsConsent, setAnalyticsConsent } from '../lib/analytics';

const TEXT = {
  ar: { label: 'إحصائيات الزيارة', body: 'بستخدم إحصائيات Google لأعرف شو بيهم الزوار. بتسمح؟', yes: 'موافق', no: 'لا' },
  en: { label: 'Visit statistics', body: 'I use Google Analytics to learn what visitors find useful. Is that OK?', yes: 'Allow', no: 'No thanks' },
};

/** Asks once, before any analytics is loaded. Not shown when analytics is off. */
export default function ConsentBanner() {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(() => ANALYTICS_ENABLED && analyticsConsent() === null);
  if (!open) return null;
  const copy = TEXT[lang === 'ar' ? 'ar' : 'en'];

  const answer = (value: 'yes' | 'no') => {
    setAnalyticsConsent(value);
    setOpen(false);
  };

  const button = 'h-9 rounded-full px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy';

  return (
    <section
      aria-label={copy.label}
      className="pointer-events-auto fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-[520px] flex-wrap items-center justify-center gap-3 rounded-[22px] border border-powder bg-white p-4 text-center shadow-warm-lg"
    >
      <p className="text-sm text-navy">{copy.body}</p>
      <button type="button" onClick={() => answer('yes')} className={`${button} bg-navy text-white`}>
        {copy.yes}
      </button>
      <button type="button" onClick={() => answer('no')} className={`${button} border border-powder text-navy`}>
        {copy.no}
      </button>
    </section>
  );
}
