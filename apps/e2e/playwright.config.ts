import { defineConfig, devices } from '@playwright/test';

// Not the development ports: a run never talks to your own API or database.
const API_PORT = '3100';
const CLIENT_URL = 'http://localhost:4300';
const CI = !!process.env['CI'];

export default defineConfig({
  testDir: './tests',
  forbidOnly: CI,
  // One retry: the API allows 5 logins a minute and a run makes 2.
  retries: CI ? 1 : 0,
  workers: 1,
  reporter: CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: CLIENT_URL, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'node start-api.ts',
      url: `http://localhost:${API_PORT}/api/v1/health`,
      env: { API_PORT },
      timeout: 120_000,
      // Gives it time to remove the database.
      gracefulShutdown: { signal: 'SIGTERM', timeout: 10_000 },
    },
    {
      command:
        'npm run start -w client -- --port 4300 --proxy-config ../e2e/proxy.conf.json',
      url: CLIENT_URL,
      timeout: 120_000,
    },
  ],
});
