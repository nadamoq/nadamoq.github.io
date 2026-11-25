import { useReducedMotion } from 'motion/react';
import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { useLanguage } from '../i18n';
import { CONTACT } from '../lib/contact';
import { ABOUT_PAGE, CONTACT_PAGE, EXPERIENCE_PAGE, PROJECTS_PAGE } from '../lib/paths';

/** The top edge: one flowing stroke in the manner of the N logo, across the whole width.
 * (viewBox 1440 x 100, stretched to fit) */
const EDGE = 'M0 74 C 150 74, 210 18, 330 22 S 520 96, 690 78 S 910 6, 1080 26 S 1320 82, 1440 46';

/**
 * The end of every page: a navy band whose top edge is the logo's flowing line, finished with the
 * logo's diamond node. On it, my own slogan signs the page, with
 * the page links, the contact icons and one line of copyright.
 */
export default function Footer() {
  const { t } = useLanguage();
  const copy = t.footer;
  const reduce = useReducedMotion();
  const pages = [
    { label: t.nav.about, href: ABOUT_PAGE },
    { label: t.nav.experience, href: EXPERIENCE_PAGE },
    { label: t.nav.projects, href: PROJECTS_PAGE },
    { label: t.nav.contact, href: CONTACT_PAGE },
  ];
  const links = [
    { label: 'GitHub', href: CONTACT.github, Icon: Github },
    { label: 'LinkedIn', href: CONTACT.linkedin, Icon: Linkedin },
    { label: 'Email', href: CONTACT.email && `mailto:${CONTACT.email}`, Icon: Mail },
  ].filter((l) => l.href);

  const words = t.hero.taglineStrong.split(' ');
  const strongLast = words.pop();
  const strongStart = words.join(' ');

  const toTop = () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });

  return (
    <footer className="w-full bg-cream">
      {/* The wave. The line is the same shape as the fill's edge; the drawing keeps left to right. */}
      <div aria-hidden="true" dir="ltr" className="relative h-14 sm:h-24">
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <path d={`${EDGE} L 1440 101 L 0 101 Z`} className="fill-ink" />
          {/* The hijab-colored line rides a little above the navy edge */}
          <path d={EDGE} transform="translate(0 -7)" fill="none" strokeWidth={3} vectorEffect="non-scaling-stroke" className="stroke-sand" />
        </svg>
        {/* The node ends the line, just inside the edge: the line ends 39 of 100 down */}
        <span style={{ top: 'calc(39% - 7px)' }} className="absolute right-2 h-3.5 w-3.5 rotate-45 rounded-[4px] bg-royal shadow-[0_0_14px_rgba(65,105,225,0.8)]" />
      </div>

      <div className="-mt-px bg-ink px-5 pt-4 pb-5 text-center sm:px-6">
        {/* Two lines set like steps: the top one to the left, the bottom one to the right (in both
            languages), with a light sweeping over the last word */}
        <p className="hero-display mx-auto w-fit max-w-full text-[1.4rem] leading-[1.7] sm:text-4xl sm:leading-[1.6]">
          <span className="block -translate-x-5 text-white sm:-translate-x-16">{t.hero.taglineSoft}</span>
          <span className="block translate-x-5 font-bold text-sand sm:translate-x-16">
            {strongStart} <span className="word-shine inline-block">{strongLast}</span>
          </span>
        </p>

        <nav aria-label={t.navLabel} className="mt-6">
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {pages.map((page, i) => (
              <li key={page.href} className="flex items-center gap-5">
                {i > 0 && <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 rounded-[2px] bg-royal-light/50 max-sm:hidden" />}
                <a href={page.href} className="rounded-md text-sm font-medium text-ice/85 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                  {page.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mx-auto mt-7 flex max-w-[960px] flex-col-reverse items-center gap-4 border-t border-white/10 pt-5 sm:flex-row sm:justify-between">
          <p className="text-xs text-ice/60">
            © <bdi>{new Date().getFullYear()}</bdi> {t.name}
          </p>
          <div className="flex items-center gap-2">
            {links.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                title={label}
                {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noreferrer' })}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-ice transition-colors hover:border-sand hover:text-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </a>
            ))}
            <button
              type="button"
              onClick={toTop}
              aria-label={copy.toTop}
              title={copy.toTop}
              className="ms-2 grid h-10 w-10 place-items-center rounded-full bg-white text-navy transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
