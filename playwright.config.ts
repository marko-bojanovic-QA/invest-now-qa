import { defineConfig, devices } from '@playwright/test';
import { DB_PATH, PORT } from './tests/environment.ts';

const baseURL = `http://localhost:${PORT}`;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  // A forgotten test.only must not pass as a full run.
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }], ...(isCI ? [['github'] as const] : [])],
  use: {
    baseURL,
    locale: 'en-US',
    timezoneId: 'Europe/Copenhagen',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run test:server',
    url: `${baseURL}/api/health`,
    reuseExistingServer: false,
    env: {
      PORT: String(PORT),
      DB_PATH,
      // Always the free demo answers, also when .env holds a key.
      ASSISTANT_API_KEY: '',
    },
  },
});
