import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv, type Plugin} from 'vite';
import {CONTACT} from './src/lib/contact.ts';
import {isEnglishPath, pathIn, projectHref} from './src/lib/paths.ts';
import {PROJECT_IDS} from './src/lib/projectIds.ts';
import vercel from './vercel.json' with {type: 'json'};
import {projectPages} from './vite-project-pages.ts';

const root = import.meta.dirname;

/**
 * What sharing and search engines need. Link previews and the sitemap need full addresses, so they
 * use SITE_URL (see .env.example). Set it before building for the server; without it the build
 * still works, with a relative preview image and no sitemap.
 */
function seo(siteUrl: string): Plugin {
  const site = siteUrl.replace(/\/+$/, '');
  return {
    name: 'seo',
    transformIndexHtml(_html, ctx) {
      const path = ctx.path.replace(/index\.html$/, '');
      const lang = isEnglishPath(path) ? 'en' : 'ar';
      // The page's Arabic address, which both languages share
      const page = pathIn(path, 'ar');
      const meta = (property: string, content: string) => ({tag: 'meta', attrs: {property, content}, injectTo: 'head' as const});
      const tags = [meta('og:image', `${site}/og.png`), meta('og:image:width', '1200'), meta('og:image:height', '630')];
      const [locale, other] = lang === 'ar' ? ['ar_AR', 'en_US'] : ['en_US', 'ar_AR'];
      tags.push(meta('og:site_name', lang === 'ar' ? 'ندى المقيد' : 'Nada Almoqayad'), meta('og:locale', locale), meta('og:locale:alternate', other));
      // The bare project page only answers addresses with no known project: keep it out of search.
      // Each project's own page is written by projectPages() from this one.
      if (page === '/project/') {
        return [...tags, {tag: 'meta', attrs: {name: 'robots', content: 'noindex'}, injectTo: 'head' as const}];
      }
      if (site) {
        tags.push(meta('og:url', `${site}${path}`));
        const link = (attrs: Record<string, string>) => ({tag: 'link', attrs, injectTo: 'head' as const});
        const canonical = link({rel: 'canonical', href: `${site}${path}`});
        const alternates = [
          link({rel: 'alternate', hreflang: 'ar', href: `${site}${page}`}),
          link({rel: 'alternate', hreflang: 'en', href: `${site}${pathIn(page, 'en')}`}),
          link({rel: 'alternate', hreflang: 'x-default', href: `${site}${page}`}),
        ];
        // Who the site is about, for search engines: on the home page only
        const person = {
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: lang === 'ar' ? 'ندى المقيد' : 'Nada Almoqayad',
          alternateName: lang === 'ar' ? 'Nada Almoqayad' : 'ندى المقيد',
          jobTitle: 'Software Engineer & Back-End Developer',
          knowsAbout: ['PHP', 'Laravel', 'REST APIs', 'Databases'],
          url: `${site}/`,
          sameAs: [CONTACT.github, CONTACT.linkedin],
        };
        const jsonLd = {tag: 'script', attrs: {type: 'application/ld+json'}, children: JSON.stringify(person), injectTo: 'head' as const};
        return page === '/' ? [...tags, canonical, ...alternates, jsonLd] : [...tags, canonical, ...alternates];
      }
      return tags;
    },
    generateBundle() {
      const robots = ['User-agent: *', 'Allow: /', ...(site ? [`Sitemap: ${site}/sitemap.xml`] : [])];
      this.emitFile({type: 'asset', fileName: 'robots.txt', source: `${robots.join('\n')}\n`});
      if (!site) {
        this.warn('SITE_URL is not set: no sitemap.xml, and link previews will not have full addresses.');
        return;
      }
      const pages = ['/', '/about/', '/experience/', '/projects/', '/contact/', ...PROJECT_IDS.map(projectHref)];
      // Each page is listed once per language, each pointing at both
      const urls = pages
        .flatMap((p) => {
          const both = (['ar', 'en'] as const).map((l) => [l, `${site}${pathIn(p, l)}`]);
          const links = both.map(([l, href]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${href}"/>`).join('');
          return both.map(([, href]) => `  <url><loc>${href}</loc>${links}</url>`);
        })
        .join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, root, '');
  // On Vercel, fall back to the project's production domain when SITE_URL is not set
  const site = (env.SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : '')).replace(/\/+$/, '');
  return {
    plugins: [react(), tailwindcss(), seo(site), projectPages(site)],
    // `npm run preview` sends the same security headers as the live site, to catch a blocked resource
    preview: {headers: Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value]))},
    build: {
      // Every page is its own HTML file: home, all projects, one project's details, about me,
      // experience, and contact
      rolldownOptions: {
        // Arabic pages at the root, the same ones in English under en/
        input: Object.fromEntries(
          ['', 'en/'].flatMap((base) =>
            ['', 'projects/', 'about/', 'experience/', 'contact/', 'project/'].map((dir) => [
              `${base}${dir}index`,
              path.resolve(root, `${base}${dir}index.html`),
            ]),
          ),
        ),
      },
    },
  };
});
