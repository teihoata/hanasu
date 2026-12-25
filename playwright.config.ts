import { defineConfig, devices } from '@playwright/test';

// Runs the built app: `npm run build` first. One browser at a time (see AGENTS.md).
const port = process.env.E2E_PORT ?? '8766';

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'output/e2e',
  workers: 1,
  reporter: 'list',
  use: { baseURL: `http://127.0.0.1:${port}`, trace: 'retain-on-failure' },
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } }],
  webServer: {
    command: 'node dist/server/index.js',
    url: `http://127.0.0.1:${port}/health`,
    env: { PORT: port },
  },
});
