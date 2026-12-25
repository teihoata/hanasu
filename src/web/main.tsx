import '@fontsource/zen-maru-gothic/500.css';
import '@fontsource/zen-maru-gothic/700.css';
import './theme.css';
import { App as NativeApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App.js';

// The native apps carry their files with them; a service worker there would only serve stale ones.
if (!Capacitor.isNativePlatform()) registerSW();
// Android's back button walks back through the screens, and leaves the app from the first.
else void NativeApp.addListener('backButton', ({ canGoBack }) => (canGoBack ? window.history.back() : void NativeApp.exitApp()));

// Ask the browser not to clear progress when space runs short.
void navigator.storage?.persist?.();

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
