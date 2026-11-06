import { defineConfig, devices } from '@playwright/test';
import { env } from './config/env';

// testDir '.' + testMatch picks up both your own specs (tests/) and the
// worked example (examples/); deleting examples/ needs no config change.
export default defineConfig({
  testDir: '.',
  testMatch: ['tests/**/*.spec.ts', 'examples/**/*.spec.ts'],

  forbidOnly: env.isCI,

  // CI-only: a test that needs a retry to pass is a bug to investigate.
  retries: env.isCI ? 2 : 0,

  // ~2 workers on a standard GitHub runner. The worked example's target
  // (www.opencart.com) rate-limits at 3+ concurrent workers; raise this if
  // your own application can take more load.
  workers: env.isCI ? '50%' : undefined,

  fullyParallel: true,

  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },

  reporter: [
    ['./reporters/custom-reporter.ts'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['junit', { outputFile: 'reports/junit/results.xml' }],
    // Read by the CI scripts in .github/scripts/.
    ['json', { outputFile: 'reports/results.json' }],
  ],
  outputDir: 'reports/test-results',

  use: {
    baseURL: env.baseURL,

    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',

    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
