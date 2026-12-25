import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Permanent once the app is in a store.
  appId: 'nz.marcusball.hanasu',
  appName: 'Hanasu',
  webDir: 'dist/web',
  backgroundColor: '#f2f0e9',
  // The app draws indigo behind the clock, so its text is light in day and night mode.
  plugins: { SystemBars: { style: 'DARK', initialViewportFitValueHint: 'cover' } },
};

export default config;
