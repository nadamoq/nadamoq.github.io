import { firebaseConfig, getFirebaseApp } from './firebaseApp';

/**
 * Visit analytics (Google Analytics 4, through Firebase). Page views are sent by Analytics itself on
 * every page load; on top of that this file records where visitors spend their time: which section
 * of a page they reach, which project they open, which outside link or way of contact they use.
 *
 * Built to cost the first paint nothing: the Firebase Analytics code and Google's script are loaded
 * only after the page has finished loading and the browser is idle, and the section and click
 * watchers are one observer and one listener for the whole page. Off in development, off without
 * VITE_FIREBASE_MEASUREMENT_ID (see .env.example), and off for visitors who send Do Not Track.
 * Nothing is loaded until the visitor agrees in the consent banner (see ConsentBanner).
 */
export const ANALYTICS_ENABLED =
  !import.meta.env.DEV &&
  Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId && firebaseConfig.measurementId) &&
  typeof navigator !== 'undefined' &&
  navigator.doNotTrack !== '1';

const CONSENT_KEY = 'portfolio-analytics-consent';

/** The visitor's answer to the consent banner, or null when not asked yet */
export function analyticsConsent(): 'yes' | 'no' | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === 'yes' || value === 'no' ? value : null;
  } catch {
    return null;
  }
}

export function setAnalyticsConsent(value: 'yes' | 'no') {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* storage blocked: the answer holds for this page only */
  }
  if (value === 'yes') initAnalytics();
  else waiting.length = 0;
}

type Params = Record<string, string | number>;

let send: ((name: string, params?: Params) => void) | null = null;
const waiting: [string, Params | undefined][] = [];
let started = false;

/** Records an event. Before Analytics has loaded it waits in a short queue; it never throws. */
export function trackEvent(name: string, params?: Params): void {
  if (!ANALYTICS_ENABLED) return;
  try {
    if (send) send(name, params);
    else if (waiting.length < 50) waiting.push([name, params]);
  } catch {
    /* analytics must never break the page */
  }
}

/** Link clicks: one listener on the document, so no component needs to know about analytics */
function onClick(e: MouseEvent) {
  const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!link) return;
  if (link.getAttribute('href')?.startsWith('mailto:')) {
    trackEvent('contact_click', { method: 'email' });
    return;
  }
  let url: URL;
  try {
    url = new URL(link.href, location.href);
  } catch {
    return;
  }
  if (url.origin === location.origin) {
    const id = url.pathname.match(/^(?:\/en)?\/project\/([a-z0-9-]+)\/?$/)?.[1];
    if (id) trackEvent('project_open', { project_id: id });
    return;
  }
  const first = url.pathname.split('/').filter(Boolean);
  if (url.hostname === 'github.com' && first.length === 1) trackEvent('social_click', { network: 'github' });
  else if (url.hostname.endsWith('linkedin.com')) trackEvent('social_click', { network: 'linkedin' });
  else trackEvent('outbound_click', { link_domain: url.hostname, link_url: url.origin + url.pathname });
}

/** Sections: counted once per page view, when a section reaches the middle of the screen */
function watchSections() {
  if (!('IntersectionObserver' in window)) return;
  const seen = new Set<string>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = entry.target.id;
        if (!entry.isIntersecting || seen.has(id)) continue;
        seen.add(id);
        observer.unobserve(entry.target);
        trackEvent('section_view', { section_id: id });
      }
    },
    { rootMargin: '-35% 0px -35% 0px' },
  );
  document.querySelectorAll('section[id]').forEach((el) => observer.observe(el));
}

async function load() {
  watchSections();
  document.addEventListener('click', onClick, { capture: true, passive: true });
  try {
    const [app, { getAnalytics, isSupported, logEvent }] = await Promise.all([getFirebaseApp(), import('firebase/analytics')]);
    if (!(await isSupported())) return;
    const analytics = getAnalytics(app);
    send = (name, params) => logEvent(analytics, name, params);
    for (const [name, params] of waiting.splice(0)) send(name, params);
  } catch {
    /* blocked by the browser or an extension: the site works the same */
  }
}

/** Call once per page. Starts after the page has loaded and the browser has nothing better to do. */
export function initAnalytics(): void {
  if (!ANALYTICS_ENABLED || started || analyticsConsent() !== 'yes') return;
  started = true;
  const whenIdle = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(() => void load(), { timeout: 5000 });
    else setTimeout(() => void load(), 3000);
  };
  if (document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle, { once: true });
}
