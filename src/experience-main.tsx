import {createRoot} from 'react-dom/client';
import ExperiencePage from './ExperiencePage.tsx';
import BulbCursor from './components/BulbCursor.tsx';
import {LanguageProvider, type Dictionary} from './i18n.tsx';
import {initAnalytics} from './lib/analytics.ts';
import './lib/visit.ts';
import './index.css';

initAnalytics();

const pageDescription = (t: Dictionary) => t.pageDescriptions.experience;
const pageTitle = (t: Dictionary) => t.pageTitles.experience;

createRoot(document.getElementById('root')!).render(
  <LanguageProvider pageTitle={pageTitle} pageDescription={pageDescription}>
    <ExperiencePage />
    <BulbCursor />
  </LanguageProvider>
);
