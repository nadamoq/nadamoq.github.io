import type {Plugin} from 'vite';
import {translations, type Lang} from './src/i18n.tsx';
import {pathIn, projectHref} from './src/lib/paths.ts';
import {PROJECT_IDS, projectTitle} from './src/lib/projectIds.ts';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Writes one ready HTML file per project and language (project/<id>/ and en/project/<id>/), so link
 * previews and search engines get each project's own title, description and text without running
 * JavaScript. Each is a copy of the built project/index.html; React replaces the text when it starts.
 */
export function projectPages(site: string): Plugin {
  return {
    name: 'project-pages',
    enforce: 'post',

    // The dev server has no built files: serve the shared page at each project's address
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        req.url = req.url?.replace(/^((?:\/en)?\/project\/)[a-z0-9-]+\/?(?=\?|$)/, '$1index.html');
        next();
      });
    },

    generateBundle(_options, bundle) {
      for (const lang of ['ar', 'en'] as Lang[]) {
        const base = lang === 'en' ? 'en/' : '';
        const template = bundle[`${base}project/index.html`];
        if (!template || template.type !== 'asset') this.error(`${base}project/index.html is missing from the build`);
        const t = translations[lang];

        for (const id of PROJECT_IDS) {
          const project = t.projects.items.find((p) => p.id === id);
          if (!project) this.error(`Project "${id}" has no ${lang} text in src/i18n.tsx`);
          const title = escape(projectTitle(project, t.name));
          const description = escape(project.text);
          const path = pathIn(projectHref(id), lang);

          const links = site
            ? [
                `<meta property="og:url" content="${site}${path}">`,
                `<link rel="canonical" href="${site}${path}">`,
                `<link rel="alternate" hreflang="ar" href="${site}${projectHref(id)}">`,
                `<link rel="alternate" hreflang="en" href="${site}${pathIn(projectHref(id), 'en')}">`,
                `<link rel="alternate" hreflang="x-default" href="${site}${projectHref(id)}">`,
              ].join('\n    ')
            : '';

          // Inline styles: this text is only on screen until the app has loaded
          const body = [
            '<main style="max-width:40rem;margin:0 auto;padding:6rem 1.25rem">',
            `<h1>${escape(project.title)}</h1>`,
            `<p>${escape(project.kind)}</p>`,
            `<p>${description}</p>`,
            `<ul>${project.highlights.map((h) => `<li>${escape(h)}</li>`).join('')}</ul>`,
            `<a href="${pathIn('/projects/', lang)}">${escape(t.projects.all.label)}</a>`,
            '</main>',
          ].join('');

          // Replacements are functions so that a "$" in a project's text stays as written
          const html = String(template.source)
            .replace(/\s*<meta name="robots"[^>]*>/, '')
            .replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
            .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_m, start) => start + description)
            .replace(/(<meta property="og:title" content=")[^"]*/, (_m, start) => start + title)
            .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
            .replace('</head>', () => `  ${links}\n  </head>`);

          this.emitFile({type: 'asset', fileName: `${base}project/${id}/index.html`, source: html});
        }
      }
    },
  };
}
