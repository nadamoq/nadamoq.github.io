import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type Lang = 'ar' | 'en';
export type Dir = 'rtl' | 'ltr';

/** Ids of the page sections the header can link to. A link appears once its section exists. */
export const NAV_IDS = ['about', 'projects', 'skills', 'contact'] as const;
export type NavId = (typeof NAV_IDS)[number];

/** Copy for the hero section. Drafts: edit the text here, the layout does not depend on it. */
export interface HeroCopy {
  badge: string;
  greeting: string;
  /** The short name shown in the accent color after the greeting */
  firstName: string;
  /** What I do, under the greeting */
  intro: string;
  /** The slogan, shown in two lines on the end side */
  taglineSoft: string;
  taglineStrong: string;
  sub: string;
  ctaPrimary: string;
  ctaSecondary: string;
  nowLabel: string;
  now: { title: string; meta: string }[];
  cursorHint: string;
}

export interface Dictionary {
  /** Page title and meta description */
  docTitle: string;
  docDescription: string;
  /** Header */
  name: string;
  role: string;
  switchTo: string;
  switchLabel: string;
  navLabel: string;
  menuOpen: string;
  menuClose: string;
  nav: Record<NavId, string>;
  /** Hero */
  hero: HeroCopy;
}

export const translations: Record<Lang, Dictionary> = {
  ar: {
    docTitle: 'ندى المقيد | مهندسة برمجيات ومطوّرة ويب',
    docDescription: 'ندى المقيد، مهندسة برمجيات ومطوّرة ويب.',
    name: 'ندى المقيد',
    role: 'مهندسة برمجيات · مطوّرة ويب',
    switchTo: 'English',
    switchLabel: 'التبديل إلى اللغة الإنجليزية',
    navLabel: 'التنقل الرئيسي',
    menuOpen: 'فتح القائمة',
    menuClose: 'إغلاق القائمة',
    nav: {
      about: 'عني',
      projects: 'أعمالي',
      skills: 'مهاراتي',
      contact: 'تواصل معي',
    },
    hero: {
      badge: 'مهندسة برمجيات × مطوّرة ويب',
      greeting: 'أهلاً، أنا',
      firstName: 'ندى',
      intro: 'أبني مواقع وتطبيقات ويب',
      taglineSoft: 'عيني على فكرتك،',
      taglineStrong: 'وبإيدي أحوّلها لواقع.',
      sub: 'واجهات بـ React، وAPI وقواعد بيانات بـ Laravel، كلها في مكان واحد.',
      ctaPrimary: 'تصفّح أعمالي',
      ctaSecondary: 'تواصل معي',
      nowLabel: 'أعمل عليه الآن',
      now: [
        { title: 'Rukn', meta: 'منصة تأجير عقارات · Laravel API' },
        { title: 'موقعي الشخصي', meta: 'React · TypeScript' },
      ],
      cursorHint: 'حرّك المؤشر لتلقي التحية',
    },
  },
  en: {
    docTitle: 'Nada Almoqayad | Software Engineer & Web Developer',
    docDescription: 'Nada Almoqayad, software engineer and web developer.',
    name: 'Nada Almoqayad',
    role: 'Software Engineer · Web Developer',
    switchTo: 'عربي',
    switchLabel: 'Switch to Arabic',
    navLabel: 'Main navigation',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    nav: {
      about: 'About',
      projects: 'Projects',
      skills: 'Skills',
      contact: 'Contact',
    },
    hero: {
      badge: 'Software Engineer × Web Developer',
      greeting: "Hi, I'm",
      firstName: 'Nada',
      intro: 'I build websites and web apps',
      taglineSoft: 'Eyes on your idea,',
      taglineStrong: 'hands on the build.',
      sub: 'React interfaces, Laravel APIs, and the database behind them, all in one place.',
      ctaPrimary: 'View my work',
      ctaSecondary: 'Get in touch',
      nowLabel: 'Building right now',
      now: [
        { title: 'Rukn', meta: 'Rental platform · Laravel API' },
        { title: 'My portfolio', meta: 'React · TypeScript' },
      ],
      cursorHint: 'Move your cursor to say hi',
    },
  },
};

const STORAGE_KEY = 'lang';

/** Arabic is the default; an explicit English choice is remembered between visits. */
function readStoredLang(): Lang {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
}

interface LanguageContextValue {
  lang: Lang;
  dir: Dir;
  t: Dictionary;
  toggle: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readStoredLang);
  const dir: Dir = lang === 'ar' ? 'rtl' : 'ltr';
  const t = translations[lang];

  // Keep the document in sync: language, direction, title and description
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = dir;
    document.title = t.docTitle;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', t.docDescription);
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Storage can be unavailable (private mode); the language still works for this visit.
    }
  }, [lang, dir, t]);

  const toggle = useCallback(() => setLang((l) => (l === 'ar' ? 'en' : 'ar')), []);

  const value = useMemo(() => ({ lang, dir, t, toggle }), [lang, dir, t, toggle]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside <LanguageProvider>');
  return ctx;
}
