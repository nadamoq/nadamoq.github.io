import { useEffect, useState } from 'react';
import { useLanguage, type NavId } from '../i18n';
import { ABOUT_PAGE, CONTACT_PAGE, EXPERIENCE_PAGE, PROJECTS_PAGE, localHref } from '../lib/paths';
import { trackEvent } from '../lib/analytics';
import Logo from './Logo';

/** The same links on every page, each to a page of its own */
const LINKS: NavId[] = ['experience', 'projects', 'contact', 'about'];

/**
 * Floating pill header: logo mark, name and role on the start side, page links in the middle,
 * language switch on the end side.
 */
export default function Header({ page = 'home' }: { page?: 'home' | 'projects' | 'about' | 'experience' | 'contact' }) {
  const { lang, t, toggle } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const onHome = page === 'home';
  const available = LINKS;
  const hrefOf = (id: NavId) => {
    if (id === 'about') return localHref(ABOUT_PAGE);
    if (id === 'experience') return localHref(EXPERIENCE_PAGE);
    if (id === 'projects') return localHref(PROJECTS_PAGE);
    if (id === 'contact') return localHref(CONTACT_PAGE);
    return `#${id}`;
  };
  const currentOf = (id: NavId) => (id === page ? ('page' as const) : undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const hasNav = available.length > 0;
  const otherLang = lang === 'ar' ? 'en' : 'ar';
  const solid = scrolled || menuOpen;

  return (
    <header className="fixed inset-x-0 top-3 z-30 px-3 sm:top-4">
      <div className="relative mx-auto max-w-[860px]">

      <div
        className={`relative rounded-[28px] border backdrop-blur-md transition-[background-color,box-shadow,border-color] duration-200 ${
          solid
            ? 'border-powder/60 bg-mist/90 shadow-[0_10px_32px_rgba(213,168,141,0.29)]'
            : 'border-powder/50 bg-white/55 shadow-[0_6px_24px_rgba(213,168,141,0.17)]'
        }`}
      >
        {/* Light navy tint that fades in from both ends of the pill */}
        <span
          aria-hidden="true"
          className="header-edge-tint pointer-events-none absolute inset-0 rounded-[28px]"
        />
        <a
          href="#main"
          onClick={(e) => {
            e.preventDefault();
            const main = document.querySelector('main');
            if (!main) return;
            main.tabIndex = -1;
            main.focus();
            main.scrollIntoView();
          }}
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-full focus:z-10 focus:mt-2 focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          {otherLang === 'en' ? 'تخطَّ إلى المحتوى' : 'Skip to content'}
        </a>
        <div className="relative flex h-14 items-center justify-between gap-3 ps-3 pe-2 sm:ps-4">
          <a
            href={onHome ? '#' : localHref('/')}
            onClick={() => setMenuOpen(false)}
            className="flex min-w-0 items-center gap-3 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
          >
            <Logo variant="mark" className="h-9 w-auto shrink-0" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold leading-tight text-navy sm:text-base">
                {t.name}
              </span>
              <span className="hidden truncate text-[11px] leading-tight text-muted sm:block">
                {t.role}
              </span>
            </span>
          </a>

          {hasNav && (
            <nav
              aria-label={t.navLabel}
              className="hidden items-center gap-1 text-sm font-medium text-muted md:flex"
            >
              {available.map((id) => (
                <a
                  key={id}
                  href={hrefOf(id)}
                  aria-current={currentOf(id)}
                  className="rounded-full px-3.5 py-1.5 transition-[color,background-color,transform] duration-200 aria-[current=page]:font-bold aria-[current=page]:text-navy hover:bg-royal/10 hover:text-royal motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                  {t.nav[id]}
                </a>
              ))}
            </nav>
          )}

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                trackEvent('language_change', { to: otherLang });
                toggle();
              }}
              aria-label={t.switchLabel}
              className="inline-flex h-9 items-center rounded-full border border-powder/60 bg-white/70 px-3.5 text-sm font-semibold text-navy transition-colors hover:border-navy/40 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              <span lang={otherLang}>{t.switchTo}</span>
            </button>

            {hasNav && (
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-controls="mobile-nav"
                aria-label={menuOpen ? t.menuClose : t.menuOpen}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-powder/60 bg-white/70 text-navy transition-colors hover:border-navy/40 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy md:hidden"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  {menuOpen ? (
                    <path d="M4 4l10 10M14 4L4 14" />
                  ) : (
                    <path d="M3 5h12M3 9h12M3 13h12" />
                  )}
                </svg>
              </button>
            )}
          </div>
        </div>

        {hasNav && menuOpen && (
          <nav id="mobile-nav" aria-label={t.navLabel} className="relative border-t border-powder/60 md:hidden">
            <ul className="px-4 py-2">
              {available.map((id) => (
                <li key={id}>
                  <a
                    href={hrefOf(id)}
                    aria-current={currentOf(id)}
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-md px-2 py-3 text-base font-medium text-navy transition-colors hover:bg-royal/10 hover:text-royal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                  >
                    {t.nav[id]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
      </div>
    </header>
  );
}
