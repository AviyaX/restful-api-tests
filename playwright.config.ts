import { defineConfig, devices } from '@playwright/test';
import { env } from './config/environments';

// Projects: setup (UI login -> storageState), api (no browser), ui-chromium
// (reuses the session). Cross-browser + visual suites omitted — see README.
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: env.isCI,
  retries: env.retries ?? (env.isCI ? 2 : 0),
  workers: env.workers ?? undefined,

  timeout: 30_000,
  expect: { timeout: 10_000 },

  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],

  use: {
    baseURL: env.baseURL,
    actionTimeout: 15_000,
    navigationTimeout: 20_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    headless: env.headless,
  },

  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: 'api',
      testDir: './tests/api',
      // API tests use their own request context; no page/browser opened.
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'ui-chromium',
      testDir: './tests',
      testMatch: /.*\.spec\.ts/,
      testIgnore: /tests[\\/]api[\\/].*/,
      use: {
        ...devices['Desktop Chrome'],
        storageState: env.storageStatePath,
      },
      dependencies: ['setup'],
    },
  ],
});
