import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  timeout: 45_000,
  use: {
    baseURL: 'http://127.0.0.1:4343',
    trace: 'on-first-retry',
    acceptDownloads: true,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    // Own port, so e2e never reuses another app's preview server on the shared preview port.
    command: 'node scripts/serve-out.ts',
    env: { PORT: '4343' },
    url: 'http://127.0.0.1:4343/text/',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
