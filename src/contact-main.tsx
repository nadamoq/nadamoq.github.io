import {createRoot} from 'react-dom/client';
import ContactPage from './ContactPage.tsx';
import BulbCursor from './components/BulbCursor.tsx';
import {LanguageProvider, type Dictionary} from './i18n.tsx';
import './index.css';

const pageTitle = (t: Dictionary) => `${t.nav.contact} | ${t.name}`;

createRoot(document.getElementById('root')!).render(
  <LanguageProvider pageTitle={pageTitle}>
    <ContactPage />
    <BulbCursor />
  </LanguageProvider>
);
