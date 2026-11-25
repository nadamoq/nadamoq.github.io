import {createRoot} from 'react-dom/client';
import ProjectPage from './ProjectPage.tsx';
import BulbCursor from './components/BulbCursor.tsx';
import {LanguageProvider, type Dictionary} from './i18n.tsx';
import './index.css';

// Which project to show: /project/?id=inkode
const id = new URLSearchParams(window.location.search).get('id');

const pageTitle = (t: Dictionary) =>
  `${t.projects.items.find((p) => p.id === id)?.title ?? t.projects.all.label} | ${t.name}`;

createRoot(document.getElementById('root')!).render(
  <LanguageProvider pageTitle={pageTitle}>
    <ProjectPage id={id} />
    <BulbCursor />
  </LanguageProvider>
);
