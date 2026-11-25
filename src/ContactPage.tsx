import { useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail, Send } from 'lucide-react';
import Header from './components/Header';
import Footer from './components/Footer';
import Sparkles from './components/Sparkles';
import Hl from './components/Hl';
import { useLanguage } from './i18n';
import { CONTACT } from './lib/contact';

const card = 'rounded-[22px] border border-powder/70 bg-white shadow-[0_8px_24px_rgba(213,168,141,0.18)]';
const field =
  'mt-1.5 w-full rounded-2xl border border-powder bg-cream/50 px-4 py-3 text-sm text-navy placeholder:text-steel focus-visible:border-royal focus-visible:outline-2 focus-visible:outline-royal';

/** The last part of a profile address: github.com/name -> name */
const handleOf = (url: string) => url.replace(/\/+$/, '').split('/').pop() ?? url;

/**
 * The contact page, served at /contact/ (see contact/index.html): the ways to reach me and what
 * happens next on one side, a message form on the other. The site has no server, so the form opens
 * the visitor's own email app with the message filled in; nothing is sent from the page itself.
 */
export default function ContactPage() {
  const { t } = useLanguage();
  const copy = t.contactPage;
  const reduce = useReducedMotion();
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard not available: the address is on the card for selecting
    }
  };

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get('name')).trim();
    const body = `${String(data.get('message')).trim()}\n\n${name}\n${String(data.get('email')).trim()}`;
    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`${copy.subject} ${name}`)}&body=${encodeURIComponent(body)}`;
  };

  const profiles = [
    { label: 'LinkedIn', href: CONTACT.linkedin, Icon: Linkedin },
    { label: 'GitHub', href: CONTACT.github, Icon: Github },
  ].filter((p) => p.href);

  const enter = (delay: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 28 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <>
      <Header page="contact" />
      <main className="relative min-h-svh w-full overflow-clip bg-cream px-5 pt-28 pb-10 sm:px-6 sm:pt-36">
        <Sparkles tone="light" />
        <div className="relative mx-auto max-w-[1040px]">
          <motion.header {...enter(0)} className="text-center md:text-start">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-navy">
              <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-[#3fae67]" />
              {copy.available}
            </p>
            <h1 className="hero-display mt-3 text-3xl leading-[1.3] font-bold text-navy sm:text-5xl">
              <Hl text={copy.title} />
            </h1>
            <p className="mt-3 text-base leading-loose text-muted">{copy.intro}</p>
          </motion.header>

          <div className="mt-8 grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <motion.div {...enter(0.1)} className="space-y-3">
              {CONTACT.email && (
                <div className={`flex items-center gap-3 p-4 ${card}`}>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-navy text-white">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-muted">{copy.emailLabel}</span>
                    <a href={`mailto:${CONTACT.email}`} dir="ltr" className="block truncate text-sm font-bold text-navy hover:text-royal rtl:text-right">
                      {CONTACT.email}
                    </a>
                  </span>
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label={copied ? t.contact.copied : t.contact.copyEmail}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-powder text-navy hover:border-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                  >
                    {copied ? <Check className="h-4 w-4 text-[#3fae67]" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              )}

              <ul className="grid grid-cols-2 gap-3">
                {profiles.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noreferrer" className={`block p-4 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${card}`}>
                      <span className="flex items-center justify-between text-navy">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                        <ArrowUpRight className="h-4 w-4 text-steel rtl:-scale-x-100" aria-hidden="true" />
                      </span>
                      <span className="mt-3 block text-sm font-bold text-navy">{label}</span>
                      <span dir="ltr" className="block truncate text-xs text-muted rtl:text-right">
                        {handleOf(href)}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <section aria-labelledby="next-title" className={`p-5 ${card}`}>
                <h2 id="next-title" className="text-base font-bold text-navy">{copy.nextTitle}</h2>
                <ol className="mt-4 space-y-4">
                  {copy.steps.map((step, i) => (
                    <li key={step.title} className="flex gap-3">
                      <span dir="ltr" className="font-mono-tabular grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ice text-xs font-bold text-royal">
                        {i + 1}
                      </span>
                      <span>
                        <span className="block text-sm font-bold text-navy">{step.title}</span>
                        <span className="block text-[13px] leading-relaxed text-muted">{step.text}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            </motion.div>

            <motion.form {...enter(0.2)} onSubmit={send} className={`space-y-4 p-5 sm:p-7 ${card}`}>
              <label className="block text-sm font-bold text-navy">
                {copy.name}
                <input name="name" type="text" required autoComplete="name" placeholder={copy.namePlaceholder} className={field} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {copy.emailLabel}
                <input name="email" type="email" required autoComplete="email" dir="ltr" placeholder="you@example.com" className={`${field} rtl:text-right`} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {copy.message}
                <textarea name="message" required rows={6} placeholder={copy.messagePlaceholder} className={`${field} resize-y`} />
              </label>
              <button type="submit" className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-navy text-sm font-semibold text-white transition-colors hover:bg-royal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy">
                <Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                {copy.send}
              </button>
              <p className="text-center text-xs leading-relaxed text-muted">{copy.note}</p>
            </motion.form>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
