# Playwright UI Template

A starting point for UI test automation with [Playwright Test](https://playwright.dev/), TypeScript and the Page Object Model. It ships with CI, a custom terminal reporter, a test-history dashboard, and a worked example against [www.opencart.com](https://www.opencart.com/) in `examples/`.

## Using it as a template

1. Create a repo from this template.
2. Add your Page Objects under `pages/`, fixtures under `fixtures/`, and specs under `tests/` (see [Writing a test](#writing-a-test)).
3. Point the `APP_*_BASE_URL` variables at your application (see [Environments](#environments)).
4. Delete `examples/`. Nothing else depends on it.

## Project structure

```
playwright.config.ts   Projects, timeouts, retries, reporters
config/env.ts          The only reader of process.env
pages/base.page.ts     BasePage: navigation relative to baseURL
fixtures/              Your test.extend(...) fixture files
tests/                 Your specs
utils/worker-scope.ts  uniqueId() for worker-safe test data
reporters/             Custom terminal reporter
examples/opencart/     Worked example: pages, components, fixture, specs
.github/               CI workflow, Dependabot, report/history scripts
reports/               Generated: HTML, JUnit, JSON, traces, screenshots, video
```

## Setup

Requires Node.js 18+.

```bash
npm install
npm run install:browsers   # Chromium, Firefox, WebKit + OS dependencies
cp .env.example .env       # optional; every variable has a default
```

## Running tests

```bash
npm test                   # all browser projects, headless, parallel
npm run test:chromium      # one project (also :firefox, :webkit)
npm run test:smoke         # @smoke only
npm run test:regression    # @regression only
npm run test:headed        # visible browser
npm run test:ui            # UI mode, best for authoring
npm run test:debug         # Playwright Inspector
npm run report             # open the last HTML report
npx playwright test examples/opencart/tests/home.spec.ts
npx playwright test -g "renders the hero heading"
```

## Writing a test

1. Add a Page Object under `pages/`, extending `BasePage`.
2. Register it as a fixture in your fixture file (pattern: `examples/opencart/fixtures/opencart.fixture.ts`).
3. Write the spec under `tests/`, importing `test`/`expect` from your fixture file:

```ts
import { test, expect } from '../fixtures/base.fixture';

test('does the thing', { tag: '@smoke' }, async ({ loginPage }) => {
  await loginPage.goto();
  await expect(loginPage.heading).toBeVisible();
});
```

Conventions:

- **Page Objects** expose locators as `readonly` fields and actions as methods. They never call `expect`; assertions live in tests.
- **Shared regions** (nav, modals) are `<Name>Component` classes composed into pages, not inherited.
- **Steps:** wrap each Page Object action in `test.step(...)`. The terminal reporter prints steps live, so the last step printed is the one that failed.
- **Locators:** prefer `getByRole` / `getByLabel` / `getByText`, then `getByTestId`. Use CSS only when nothing semantic exists, with a comment saying why.
- **Waiting:** web-first assertions only, never `page.waitForTimeout`.
- **Independence:** `fullyParallel` is on. Tests must not depend on each other; use `uniqueId()` for any data a test creates.
- **Tags:** every test is `@smoke` (one fast happy path per feature area) or `@regression` (everything else), using Playwright's `tag` option.

## Retries and debugging

- `retries` is 2 on CI and 0 locally. CI flags any test that passed only after a retry. Treat that as a bug to fix, not noise.
- Traces, screenshots and video are kept for failed tests only, under `reports/test-results/`. Open a trace with `npx playwright show-trace path/to/trace.zip`.

## Environments

`TEST_ENV=dev|stage|prod` (default `prod`) selects `APP_DEV_BASE_URL`, `APP_STAGE_BASE_URL` or `APP_PROD_BASE_URL` as Playwright's `baseURL`. Each defaults to `https://www.opencart.com`, so the example runs with no `.env`. `APP_BASE_URL` overrides all three. An unknown `TEST_ENV` fails at startup.

```bash
npm run test:dev    # also test:stage, test:prod
```

## Continuous integration

`.github/workflows/playwright.yml` runs on pushes and PRs to `main`, nightly at 01:00 UTC, and on manual dispatch (inputs: `project`, `spec`, `environment`).

- **quality-gates:** `npm run typecheck` and `npm run lint` (typescript-eslint plus eslint-plugin-playwright, which also rejects `test.only` and undocumented `test.skip`). Must pass before e2e starts.
- **e2e:** runs Chromium only by default. Pull requests run `@smoke`; every other trigger runs the full suite. The whole run is retried once after 45s, to ride out the example site's rate limiting.
- **Reports:** a job summary with counts, a warning for each test that passed only after a retry, and HTML, JUnit and failure-artifact uploads (kept 14 days).
- Actions are pinned by SHA; Dependabot bumps them and npm packages weekly. A newer run on the same branch cancels the one in flight.

## Test history dashboard

Each push to `main` appends the run's counts to `history.json` (the last 500 runs are kept) and regenerates `dashboard.html`. Both live on the orphan `test-history` branch. Committing them to `main` would re-trigger the workflow. The dashboard is static HTML with inline SVG charts: suite size over time, results per run, and recent runs.

To view it:

- `git fetch origin test-history && git show origin/test-history:dashboard.html > dashboard.html`, then open the file.
- Or turn on GitHub Pages for the `test-history` branch and open `https://<owner>.github.io/<repo>/dashboard.html`.

## Terminal reporter

`reporters/custom-reporter.ts` replaces the built-in `list` reporter, which can't be configured for either of these:

- Each test is printed once, as one line: `✘ 1 [chromium] Extension detail page › shows a Buy button… (8.8s)`.
- A failure prints the code location and frame first, then the error message.

It also prints `test.step()` titles live and, on a TTY, a clickable link to the failure screenshot. The HTML, JUnit and JSON reporters run alongside it.

## Worked example: opencart.com

Specs in `examples/opencart/tests/`: 5 `@smoke` and 16 `@regression` tests, 8 of them skipped (21 per browser). The site is a real production store and has real constraints:

- **No cart.** `route=checkout/cart` returns 404. Buy and Download redirect signed-out visitors to the login page, and `cart-checkout.spec.ts` tests that redirect.
- **Bot challenge.** Login and register pages show a Cloudflare challenge to fresh automated browsers. Those tests are skipped, with the reason given at each skip (`account.spec.ts`, `home.spec.ts`).
- **Rate limiting.** Too many parallel requests get HTTP 429. `OpenCartBasePage` fails right after navigation with a named error instead of letting locators time out. `rate-limit-handling.spec.ts` covers this with a mocked response. Locally, run one project at a time.
- **CAPTCHA on registration.** The form is filled but never submitted.
