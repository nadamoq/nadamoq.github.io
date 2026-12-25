/** The page with every project. The trailing slash matters: it is the folder projects/index.html. */
export const PROJECTS_PAGE = '/projects/';

/** The "About me" page: story, experience and certificates (about/index.html) */
export const ABOUT_PAGE = '/about/';

/** One project's own page: project/<id>/, written at build time from project/index.html */
export const projectHref = (id: string) => `/project/${id}/`;

/** The experience page (experience/index.html) */
export const EXPERIENCE_PAGE = '/experience/';

/** The contact page (contact/index.html) */
export const CONTACT_PAGE = '/contact/';

/** English pages live under /en/; the address decides the language */
export const isEnglishPath = (pathname: string) => /^\/en(\/|$)/.test(pathname);

/** The same page in the given language */
export const pathIn = (pathname: string, lang: 'ar' | 'en') => {
  const arabic = pathname.replace(/^\/en(?=\/|$)/, '') || '/';
  return lang === 'en' ? `/en${arabic}` : arabic;
};

/** A link that stays in the language of the page being read */
export const localHref = (path: string) => pathIn(path, isEnglishPath(window.location.pathname) ? 'en' : 'ar');
