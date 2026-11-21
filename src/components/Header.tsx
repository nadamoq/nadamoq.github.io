import { useEffect, useState } from 'react';
import { useLanguage } from '../i18n';
import { useAvailableSections } from '../lib/useAvailableSections';
import Logo from './Logo';

/**
 * Floating pill header: logo mark, name and role on the start side, section links in the middle,
 * language switch on the end side. Section links appear only for sections that exist on the page,
 * so there are no dead links now, and links show up on their own as sections are added (give a
 * section the matching id: about, projects, skills, contact).
 */
export default function Header() {
  const { lang, t, toggle } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const available = useAvailableSections();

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
            ? 'border-powder/60 bg-mist/90 shadow-[0_10px_32px_rgba(54,88,115,0.12)]'
            : 'border-powder/50 bg-white/55 shadow-[0_6px_24px_rgba(54,88,115,0.07)]'
        }`}
      >
        {/* Light navy tint that fades in from both ends of the pill */}
        <span
          aria-hidden="true"
          className="header-edge-tint pointer-events-none absolute inset-0 rounded-[28px]"
        />
        <div className="relative flex h-14 items-center justify-between gap-3 ps-3 pe-2 sm:ps-4">
          <a
            href="#"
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
              className="hidden items-center gap-7 text-sm font-medium text-muted md:flex"
            >
              {available.map((id) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="rounded-md transition-colors hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
                >
                  {t.nav[id]}
                </a>
              ))}
            </nav>
          )}

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggle}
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
                    href={`#${id}`}
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-md py-3 text-base font-medium text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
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
