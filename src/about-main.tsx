import {createRoot} from 'react-dom/client';
import AboutPage from './AboutPage.tsx';
import BulbCursor from './components/BulbCursor.tsx';
import {LanguageProvider, type Dictionary} from './i18n.tsx';
import './index.css';

const pageTitle = (t: Dictionary) => `${t.nav.about} | ${t.name}`;

createRoot(document.getElementById('root')!).render(
  <LanguageProvider pageTitle={pageTitle}>
    <AboutPage />
    <BulbCursor />
  </LanguageProvider>
);
