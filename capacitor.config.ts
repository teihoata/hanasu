import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Permanent once the app is in a store.
  appId: 'nz.marcusball.hanasu',
  appName: 'Hanasu',
  webDir: 'dist/web',
  backgroundColor: '#f2f0e9',
  // The app draws indigo behind the clock, so its text is light in day and night mode.
  plugins: {
    SystemBars: { style: 'DARK', initialViewportFitValueHint: 'cover' },
    // Not shown on an iPhone while the app is open: she is already here.
    LocalNotifications: { smallIcon: 'ic_stat_hanasu', iconColor: '#1f3763', presentationOptions: [] },
  },
};

export default config;
