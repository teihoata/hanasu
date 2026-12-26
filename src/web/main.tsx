import '@fontsource/zen-maru-gothic/500.css';
import '@fontsource/zen-maru-gothic/700.css';
import './theme.css';
import { App as NativeApp } from '@capacitor/app';
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.js';
import { clearCopies } from './game/copy.js';
import { forgetOld } from './game/recordings.js';
import { chime, unlockSound } from './game/sound.js';
import { stopTakes } from './game/diary.js';
import { openFromReminder } from './game/reminders.js';
import { keepUpToDate } from './game/update.js';
import { hush, unlockVoice } from './game/voice.js';

// The native apps carry their files with them; a service worker there would only serve stale ones.
if (!Capacitor.isNativePlatform()) keepUpToDate();
// Android's back button walks back through the screens, and leaves the app from the first.
else {
  void NativeApp.addListener('backButton', ({ canGoBack }) => (canGoBack ? window.history.back() : void NativeApp.exitApp()));
  // The strip behind the clock is always indigo cloth, so the clock is always light.
  void SystemBars.setStyle({ style: SystemBarsStyle.Dark }).catch(() => {});
  openFromReminder();
  // A saved copy is only in the cache long enough to be handed on.
  void clearCopies();
}

// Any tap turns the voice and the sounds on, and again after a call or another app took them.
document.addEventListener(
  'click',
  (event) => {
    unlockVoice();
    unlockSound();
    const key = (event.target as Element).closest?.('.press, .chip, .tile, .choice, .switch, a');
    if (key) chime(key.classList.contains('tile') ? 'tile' : 'tap');
  },
  true,
);
// Nobody wants their pocket to talk.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  hush();
  stopTakes();
});

void forgetOld().catch(() => {});

// Ask the browser not to clear progress when space runs short.
void navigator.storage?.persist?.();

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
