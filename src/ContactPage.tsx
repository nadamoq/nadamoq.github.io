import { useRef, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail, Send } from 'lucide-react';
import Header from './components/Header';
import Footer from './components/Footer';
import FloatingActions from './components/FloatingActions';
import Sparkles from './components/Sparkles';
import Hl from './components/Hl';
import { useLanguage } from './i18n';
import { trackEvent } from './lib/analytics';
import { CONTACT } from './lib/contact';
import { cleanEnv } from './lib/env';

const card = 'rounded-[22px] border border-powder/70 bg-white shadow-[0_8px_24px_rgba(213,168,141,0.18)]';
const field =
  'mt-1.5 w-full rounded-2xl border border-powder bg-cream/50 px-4 py-3 text-sm text-navy placeholder:text-muted focus-visible:border-royal focus-visible:outline-2 focus-visible:outline-royal';

/** The last part of a profile address: github.com/name -> name */
const handleOf = (url: string) => url.replace(/\/+$/, '').split('/').pop() ?? url;

/**
 * Address of the Google Apps Script that emails the form to me (see google-apps-script/README.md).
 * It is public, and baked in at build time. When it is not set, the form falls back to opening the
 * visitor's own email app with the message filled in.
 */
const ENDPOINT = cleanEnv(import.meta.env.VITE_CONTACT_ENDPOINT);

type Status = 'idle' | 'sending' | 'sent' | 'limited' | 'error' | 'empty';

/** A visitor who just sent a message waits this long before sending another (the script also limits) */
const COOLDOWN_MS = 60_000;
const SENT_AT_KEY = 'portfolio-contact-sent';

function sentRecently(): boolean {
  try {
    return Date.now() - Number(localStorage.getItem(SENT_AT_KEY)) < COOLDOWN_MS;
  } catch {
    return false; // storage blocked: only the script's own limits apply
  }
}

function rememberSent() {
  try {
    localStorage.setItem(SENT_AT_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
}

/**
 * The contact page, served at /contact/ (see contact/index.html): the ways to reach me and what
 * happens next on one side, a message form on the other.
 */
export default function ContactPage() {
  const { t, lang } = useLanguage();
  const copy = t.contactPage;
  const reduce = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  // When the form appeared (a person needs a few seconds to write; a bot does not) and a lock
  // that closes at once, before React has had time to disable the button
  const openedAt = useRef(Date.now());
  const busy = useRef(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setCopied(true);
      trackEvent('contact_click', { method: 'copy_email' });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard not available: the address is on the card for selecting
    }
  };

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name')).trim();
    const email = String(data.get('email')).trim();
    const message = String(data.get('message')).trim();

    // "required" accepts a field holding only spaces
    if (!name || !message) {
      setStatus('empty');
      form.querySelector<HTMLElement>(name ? '[name=message]' : '[name=name]')?.focus();
      return;
    }

    if (!ENDPOINT) {
      const body = `${message}\n\n${name}\n${email}`;
      window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`${copy.subject} ${name}`)}&body=${encodeURIComponent(body)}`;
      return;
    }

    if (busy.current) return;
    if (sentRecently()) {
      setStatus('limited');
      return;
    }
    busy.current = true;
    setStatus('sending');
    try {
      // The body is JSON sent as plain text (UTF-8): form-style bodies come out as ??? for Arabic.
      // Plain text also keeps this a simple request, so the browser sends no preflight (the script
      // cannot answer one) and the reply can be read. `hp` is the decoy field (people leave it
      // empty) and `t` is how long the form was open: the script drops what fails either check.
      const payload = { name, email, message, lang, hp: String(data.get('contact_hp') ?? ''), t: Date.now() - openedAt.current };
      const res = await fetch(ENDPOINT, { method: 'POST', body: JSON.stringify(payload) });
      const reply: { ok?: boolean; error?: string } | null = await res.json().catch(() => null);
      if (reply?.ok) {
        form.reset();
        rememberSent();
        setStatus('sent');
        trackEvent('contact_submit');
      } else {
        setStatus(reply?.error === 'limited' ? 'limited' : 'error');
      }
    } catch {
      setStatus('error');
    } finally {
      busy.current = false;
    }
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

            <motion.form {...enter(0.2)} onSubmit={send} className={`relative space-y-4 p-5 sm:p-7 ${card}`}>
              {/* Decoy for bots: people never see it. Its name is not one browsers know, and autofill is
                  switched off for it, so a real message should not trip it. Along with the time the
                  form was open, the script uses it to drop automated posts. */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <input name="contact_hp" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
              </div>
              <label className="block text-sm font-bold text-navy">
                {copy.name}
                <input name="name" type="text" required maxLength={100} autoComplete="name" placeholder={copy.namePlaceholder} className={field} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {copy.emailLabel}
                <input name="email" type="email" required maxLength={150} autoComplete="email" dir="ltr" placeholder="you@example.com" className={`${field} rtl:text-right`} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {copy.message}
                <textarea name="message" required maxLength={5000} rows={6} placeholder={copy.messagePlaceholder} className={`${field} resize-y`} />
              </label>
              {/* Above the button, so the result is on screen where the visitor just clicked */}
              <p role="status" className={`text-center text-sm font-semibold empty:hidden ${status === 'error' || status === 'empty' ? 'text-[#c0392b]' : status === 'limited' ? 'text-[#b26a00]' : 'text-[#2f8f55]'}`}>
                {status === 'sent' ? copy.sent : status === 'limited' ? copy.limited : status === 'error' ? copy.error : status === 'empty' ? copy.empty : ''}
              </p>
              <button
                type="submit"
                disabled={status === 'sending'}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-navy text-sm font-semibold text-white transition-colors hover:bg-royal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:opacity-60"
              >
                <Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                {status === 'sending' ? copy.sending : copy.send}
              </button>
              {!ENDPOINT && <p className="text-center text-xs leading-relaxed text-muted">{copy.note}</p>}
            </motion.form>
          </div>
        </div>
      </main>
      <FloatingActions linkedin={false} />
      <Footer />
    </>
  );
}
