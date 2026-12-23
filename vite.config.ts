import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv, type Plugin} from 'vite';

const root = import.meta.dirname;

/** The projects that have their own page, for the sitemap (the ids in src/i18n.tsx) */
const PROJECT_IDS = ['rukn', 'eyas', 'clinicflow', 'upclinic', 'dawak', 'bite', 'tasksai', 'inkode', 'abcquest', 'portfolio'];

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
      const page = ctx.path.replace(/index\.html$/, '');
      const meta = (property: string, content: string) => ({tag: 'meta', attrs: {property, content}, injectTo: 'head' as const});
      const tags = [meta('og:image', `${site}/og.png`), meta('og:image:width', '1200'), meta('og:image:height', '630')];
      // One file serves every project's page, so it gets no single address of its own
      if (site && page !== '/project/') {
        tags.push(meta('og:url', `${site}${page}`));
        return [...tags, {tag: 'link', attrs: {rel: 'canonical', href: `${site}${page}`}, injectTo: 'head' as const}];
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
      const pages = ['/', '/about/', '/experience/', '/projects/', '/contact/', ...PROJECT_IDS.map((id) => `/project/?id=${id}`)];
      const urls = pages.map((p) => `  <url><loc>${site}${p}</loc></url>`).join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, root, '');
  return {
    plugins: [react(), tailwindcss(), seo(env.SITE_URL ?? '')],
    build: {
      // Every page is its own HTML file: home, all projects, one project's details, about me,
      // experience, and contact
      rolldownOptions: {
        input: {
          main: path.resolve(root, 'index.html'),
          projects: path.resolve(root, 'projects/index.html'),
          about: path.resolve(root, 'about/index.html'),
          experience: path.resolve(root, 'experience/index.html'),
          contact: path.resolve(root, 'contact/index.html'),
          project: path.resolve(root, 'project/index.html'),
        },
      },
    },
  };
});
