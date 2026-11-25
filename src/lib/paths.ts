/** The page with every project. The trailing slash matters: it is the folder projects/index.html. */
export const PROJECTS_PAGE = '/projects/';

/** The "About me" page: story, experience and certificates (about/index.html) */
export const ABOUT_PAGE = '/about/';

/** One project's own page (project/index.html); the id picks the project */
export const projectHref = (id: string) => `/project/?id=${id}`;

/** The experience page (experience/index.html) */
export const EXPERIENCE_PAGE = '/experience/';

/** The contact page (contact/index.html) */
export const CONTACT_PAGE = '/contact/';
