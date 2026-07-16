/**
 * Centralized environment configuration.
 *
 * Loads variables from `.env` (see `.env.example` for the full list) and
 * exposes them as a single typed object so tests/page objects never read
 * `process.env` directly. Keeping this in one place makes it obvious what
 * environment surface the suite depends on.
 *
 * NOTE: generating/rotating real test-user credentials, per-environment
 * fixtures, or mocked backend data is the test-data-engineer's territory.
 * This file only wires up *where the values come from*, not what they are.
 */
import 'dotenv/config';

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

type TestEnvironment = 'dev' | 'stage' | 'prod';

/**
 * Which environment this run targets — set via `TEST_ENV=dev|stage|prod`
 * (defaults to `prod`). Exposed on `env` too, in case a test/reporter wants
 * to know/print which one it's running against.
 */
function resolveTestEnvironment(): TestEnvironment {
  const raw = (process.env.TEST_ENV ?? 'prod').toLowerCase();
  if (raw === 'dev' || raw === 'stage' || raw === 'prod') {
    return raw;
  }
  throw new Error(`Invalid TEST_ENV "${process.env.TEST_ENV}" — expected "dev", "stage", or "prod".`);
}

/**
 * Picks the base URL for the selected `TEST_ENV`.
 *
 * `APP_DEV_BASE_URL` / `APP_STAGE_BASE_URL` / `APP_PROD_BASE_URL` are the
 * real extensibility point here: point each one at your own application's
 * actual per-environment deployment, and `TEST_ENV` picks between them.
 *
 * All three default to `https://www.opencart.com` — the target of the
 * worked example under `examples/opencart/` (see README.md's "Worked
 * example" section). That's not a claim that a real application has one
 * production URL for all three environments; it's what makes `TEST_ENV`
 * (and the example suite) work out of the box with zero `.env` setup.
 * Replace these defaults — or set the env vars below — once you've swapped
 * in your own application.
 *
 * `APP_BASE_URL`, if set, overrides all of the above — for a one-off local
 * run against an arbitrary URL without touching `TEST_ENV`.
 */
function resolveBaseURL(testEnvironment: TestEnvironment): string {
  if (process.env.APP_BASE_URL) {
    return process.env.APP_BASE_URL;
  }

  const urlByEnvironment: Record<TestEnvironment, string> = {
    dev: required('APP_DEV_BASE_URL', 'https://www.opencart.com'),
    stage: required('APP_STAGE_BASE_URL', 'https://www.opencart.com'),
    prod: required('APP_PROD_BASE_URL', 'https://www.opencart.com'),
  };

  return urlByEnvironment[testEnvironment];
}

const testEnvironment = resolveTestEnvironment();

export const env = {
  testEnvironment,
  baseURL: resolveBaseURL(testEnvironment),
  credentials: {
    // Placeholder test-user credentials — replace with your own
    // application's real test-account env vars (or, for anything beyond a
    // single hardcoded pair, hand this off to a test-data-engineer-owned
    // fixture/builder instead).
    username: process.env.TEST_USER_USERNAME ?? 'demo-user',
    password: process.env.TEST_USER_PASSWORD ?? 'demo-password',
  },
  isCI: process.env.CI === 'true' || process.env.CI === '1',
} as const;
