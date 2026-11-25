import {createRoot} from 'react-dom/client';
import ProjectsPage from './ProjectsPage.tsx';
import BulbCursor from './components/BulbCursor.tsx';
import {LanguageProvider, type Dictionary} from './i18n.tsx';
import './index.css';

const pageTitle = (t: Dictionary) => `${t.projects.all.label} | ${t.name}`;

createRoot(document.getElementById('root')!).render(
  <LanguageProvider pageTitle={pageTitle}>
    <ProjectsPage />
    <BulbCursor />
  </LanguageProvider>
);
