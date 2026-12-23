import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import BulbCursor from './components/BulbCursor.tsx';
import Loader from './components/Loader.tsx';
import {LanguageProvider} from './i18n.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <Loader />
    <App />
    <BulbCursor />
  </LanguageProvider>
);
