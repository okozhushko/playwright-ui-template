/**
 * The only place that reads `process.env`. Tests and Page Objects import
 * `env` instead, so the suite's environment surface is visible in one file.
 */
import 'dotenv/config';

type TestEnvironment = 'dev' | 'stage' | 'prod';

// Target of the worked example in examples/opencart/. Lets the suite run with
// no .env at all; point the APP_*_BASE_URL variables at your own deployments.
const EXAMPLE_BASE_URL = 'https://www.opencart.com';

function resolveTestEnvironment(): TestEnvironment {
  const raw = (process.env.TEST_ENV ?? 'prod').toLowerCase();
  if (raw === 'dev' || raw === 'stage' || raw === 'prod') {
    return raw;
  }
  throw new Error(`Invalid TEST_ENV "${process.env.TEST_ENV}" — expected "dev", "stage", or "prod".`);
}

/** `APP_BASE_URL` overrides the per-environment URL for one-off runs. */
function resolveBaseURL(testEnvironment: TestEnvironment): string {
  if (process.env.APP_BASE_URL) {
    return process.env.APP_BASE_URL;
  }
  const urlByEnvironment: Record<TestEnvironment, string | undefined> = {
    dev: process.env.APP_DEV_BASE_URL,
    stage: process.env.APP_STAGE_BASE_URL,
    prod: process.env.APP_PROD_BASE_URL,
  };
  return urlByEnvironment[testEnvironment] ?? EXAMPLE_BASE_URL;
}

export const env = {
  baseURL: resolveBaseURL(resolveTestEnvironment()),
  isCI: process.env.CI === 'true' || process.env.CI === '1',
} as const;
