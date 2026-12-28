import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/barlow/400.css';
import '@fontsource/barlow/500.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow/700.css';
import '@fontsource/barlow-semi-condensed/500.css';
import '@fontsource/barlow-semi-condensed/700.css';
import './styles/app.css';
// Antes que React: así no se pierde el aviso de "se puede instalar" si llega muy pronto.
import './lib/install';
import App from './App';
import { I18nProvider } from './i18n/I18n';
import { CoreProvider } from './lib/CoreContext';
import { FichaProvider } from './components/FichaContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <CoreProvider>
        <FichaProvider>
          <App />
        </FichaProvider>
      </CoreProvider>
    </I18nProvider>
  </StrictMode>,
);
