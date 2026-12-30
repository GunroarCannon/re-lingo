import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/fredoka/400.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/fredoka/700.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import './styles.css';
import App from './App';
import { registerSW } from 'virtual:pwa-register';
import { unlockAudio } from './lib/audio';
import { setUpdater } from './lib/install';

window.addEventListener('pointerdown', unlockAudio, { once: true, capture: true });
window.addEventListener('keydown', unlockAudio, { once: true, capture: true });
// Updates wait for a moment between sessions instead of reloading mid-lesson.
setUpdater(registerSW({ immediate: true, onNeedRefresh: () => setUpdater(undefined, true) }));
navigator.storage?.persist?.().catch(() => {});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
