import {createRoot} from 'react-dom/client';
import ProjectPage from './ProjectPage.tsx';
import BulbCursor from './components/BulbCursor.tsx';
import {LanguageProvider, type Dictionary} from './i18n.tsx';
import {initAnalytics} from './lib/analytics.ts';
import {PROJECT_IDS, projectTitle} from './lib/projectIds.ts';
import {localHref, projectHref} from './lib/paths.ts';
import './lib/visit.ts';
import './index.css';

initAnalytics();

// Which project to show: /project/inkode/ (older links used /project/?id=inkode)
const { pathname, search, hash } = window.location;
const id = pathname.match(/\/project\/([a-z0-9-]+)\/?$/)?.[1] ?? new URLSearchParams(search).get('id');
const known = PROJECT_IDS.some((projectId) => projectId === id);
if (known && search.includes('id=')) {
  window.history.replaceState(window.history.state, '', localHref(projectHref(id!)) + hash);
}

const pageTitle = (t: Dictionary) => {
  const project = t.projects.items.find((p) => p.id === id);
  return project ? projectTitle(project, t.name) : t.pageTitles.projects;
};

const pageDescription = (t: Dictionary) =>
  t.projects.items.find((p) => p.id === id)?.text ?? t.pageDescriptions.projects;

createRoot(document.getElementById('root')!).render(
  <LanguageProvider pageTitle={pageTitle} pageDescription={pageDescription}>
    <ProjectPage id={id} />
    <BulbCursor />
  </LanguageProvider>
);
