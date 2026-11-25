import {createRoot} from 'react-dom/client';
import ExperiencePage from './ExperiencePage.tsx';
import BulbCursor from './components/BulbCursor.tsx';
import {LanguageProvider, type Dictionary} from './i18n.tsx';
import './index.css';

const pageTitle = (t: Dictionary) => `${t.nav.experience} | ${t.name}`;

createRoot(document.getElementById('root')!).render(
  <LanguageProvider pageTitle={pageTitle}>
    <ExperiencePage />
    <BulbCursor />
  </LanguageProvider>
);
