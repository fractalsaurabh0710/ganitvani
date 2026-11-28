import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/big-shoulders-display/800';
import '@fontsource/bricolage-grotesque/400';
import '@fontsource/bricolage-grotesque/600';
import '@fontsource/newsreader/400';
import '@fontsource/newsreader/400-italic';
import '@fontsource/ibm-plex-mono/400';
import '@fontsource/ibm-plex-mono/600';
import '@fontsource/tiro-devanagari-hindi/400';
import '@fontsource/tiro-bangla/400';
import '@fontsource/tiro-kannada/400';
import 'katex/dist/katex.min.css';
import './styles/tokens.css';
import './styles/press.css';
import './styles/highlighter.css';
import './styles/print.css';
import { App } from './ui/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
