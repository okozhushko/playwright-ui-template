# Playwright UI Template

A reusable, production-ready starting point for UI test automation with [Playwright Test](https://playwright.dev/) + TypeScript, using the Page Object Model. This is a **template**: clone it, delete the worked example, and build your own suite on the same structure and conventions.

## Using this as a template

1. Clone/generate a new repo from this template.
2. Delete `examples/` — it holds a worked example ([www.opencart.com](https://www.opencart.com/)), not your application. Everything else (`pages/base.page.ts`, `playwright.config.ts`, `config/`, `fixtures/`, `reporters/`, `utils/`, CI, ESLint) is generic and stays.
3. Add your own Page Objects under `pages/`, fixtures under `fixtures/`, and specs under `tests/` — see [Writing a new test](#writing-a-new-test).
4. Point `.env` at your application via `APP_DEV_BASE_URL` / `APP_STAGE_BASE_URL` / `APP_PROD_BASE_URL` — see [Environments](#environments-devstageprod).
5. Read the [Worked example](#worked-example-opencartcom) section once before deleting `examples/` — it demonstrates real patterns (rate-limit handling, Cloudflare bot-challenge documentation, smoke/regression tagging) worth carrying into your own suite, even though the specific site won't apply to you.

## Project structure

```
.
├── playwright.config.ts     # Test runner config: projects, timeouts, retries, reporters
├── tsconfig.json
├── .env.example              # Copy to .env and fill in real values
├── config/
│   └── env.ts                 # Single source of truth for env vars (baseURL, credentials)
├── pages/
│   └── base.page.ts           # BasePage: shared navigation helpers, no assertions
├── fixtures/
│   └── README.md               # Add your own fixture file(s) here
├── tests/
│   └── README.md               # Add your own spec files here
├── utils/
│   └── worker-scope.ts        # Helper for per-worker-unique test data
├── reporters/
│   ├── custom-reporter.ts     # Terminal reporter used instead of the built-in `list` — see below
│   └── terminal-links.ts      # OSC 8 clickable-hyperlink helper, used by custom-reporter.ts
├── examples/
│   └── opencart/                # Worked example — delete this directory once replaced
│       ├── pages/                  # OpenCartBasePage, OpenCartHomePage, MarketplacePage, ProductPage, ...
│       │   └── components/           # NavComponent, AlertComponent — shared regions
│       ├── fixtures/
│       │   └── opencart.fixture.ts   # test.extend(...) wiring the example's Page Objects
│       └── tests/                  # home, marketplace-search, product, cart-checkout, account, rate-limit-handling
└── reports/                    # Generated: HTML report, JUnit XML, traces, screenshots, video
```

`playwright.config.ts` discovers specs from both `tests/**/*.spec.ts` and `examples/**/*.spec.ts` (`testDir: '.'` + an explicit `testMatch`) — so the worked example runs out of the box alongside (or, once `examples/` is deleted, instead of) your own suite. No config changes are needed either to keep it around temporarily or to remove it.

## Setup

```bash
npm install
npm run install:browsers   # installs Chromium/Firefox/WebKit + OS deps
cp .env.example .env       # fill in real values for your app
```

## Running tests

```bash
npm test                   # headless, all 3 browser projects, parallel
npm run test:headed        # headed (visible browser)
npm run test:ui            # Playwright's interactive UI mode — best for authoring
npm run test:debug         # Playwright Inspector, step-through debugging
npm run test:chromium      # single project only
npm run test:smoke         # @smoke only — see "Smoke vs. regression tests" below
npm run test:regression    # @regression only
npx playwright test examples/opencart/tests/home.spec.ts   # single file
npx playwright test -g "renders the hero heading"           # single test by title
```

View the last HTML report:

```bash
npm run report
```

## Smoke vs. regression tests

Tag every test `@smoke` or `@regression` — Playwright's built-in `tag` option (`test('...', { tag: '@smoke' }, ...)`), not a title convention, so tags show up in the HTML/JUnit/JSON reports and are filterable via `--grep` without any custom matching logic.

- **`@smoke`**: a small, fast, deterministic set — one representative happy-path test per feature area — that proves the core flows still work. The worked example ships 5.
- **`@regression`**: everything else — exhaustive/edge-case coverage. The worked example ships 16, including tests inside `.skip`ped `describe` blocks (tagged at the `describe` level, since a skipped test can't serve as a smoke signal either way — see the [Worked example](#worked-example-opencartcom) section for why those specific ones are skipped).

Run either bucket locally:

```bash
npm run test:smoke
npm run test:regression
# or, equivalently:
npx playwright test --grep @smoke
```

**In CI** (`.github/workflows/playwright.yml`, `e2e` job): `pull_request` runs `@smoke` only, for fast feedback and lower load; `push` to `main`, the nightly `schedule`, and `workflow_dispatch` all run the full suite (`@smoke` + `@regression`). See the comment on the "Run Playwright tests" step for exactly how the `--grep` flag is built per-trigger and how it composes with `workflow_dispatch`'s `spec` input.

## Writing a new test

1. Add/extend a Page Object under `pages/` — see [Page Objects](#page-objects) below.
2. Wire the Page Object into your fixture file under `fixtures/` (`test.extend(...)`), following the pattern in `examples/opencart/fixtures/opencart.fixture.ts`.
3. Add a spec under `tests/`, importing `test`/`expect` from your fixture file (not directly from `@playwright/test`), so it gets your project's fixtures:

```ts
import { test, expect } from '../fixtures/base.fixture';

test.describe('Feature name', () => {
  test('does the thing', { tag: '@smoke' }, async ({ loginPage }) => {
    await loginPage.goto();
    // ... actions via the Page Object ...
    await expect(loginPage.heading).toBeVisible(); // assertions live in the test
  });
});
```

Rules of thumb:
- **One test, one behavior.** Keep tests independent — no test should depend on another having run first (`fullyParallel: true` is on by default and will happily interleave them).
- Prefer `getByRole` / `getByLabel` / `getByText` locators; fall back to `getByTestId`; use raw CSS only as a last resort with a comment explaining why (see `examples/opencart/pages/components/alert.component.ts` for an example).
- Use web-first assertions (`await expect(locator).toBeVisible()`) — never `page.waitForTimeout(...)`. Playwright auto-waits; a manual sleep is almost always masking a missing wait condition.
- If a test needs to create its own data, make it worker-safe with `utils/worker-scope.ts`'s `uniqueId()` rather than a hardcoded value that could collide across parallel workers.

## Page Objects

- One class per page or reusable component: `<Name>Page` (e.g. `LoginPage`) or `<Name>Component` (e.g. `NavComponent`).
- The constructor takes `Page` and stores every locator as a `readonly` field — locators are built once, not re-queried inside every method.
- Page Objects expose **actions** (`login(user, pass)`) and **getters** (`this.heading`) only. They never contain `expect(...)` — that keeps failure messages pointing at the test's actual intent.
- Extend `BasePage` for page-level navigation helpers (`goto`, `getTitle`, ...) — it navigates relative to `use.baseURL` (`playwright.config.ts`), so real Page Objects should call `this.goto(path)` / `this.page.goto(path)` with a relative path rather than building an absolute URL by hand.
- Compose (don't inherit) for regions shared *across* pages — e.g. `NavComponent` is instantiated by every `examples/opencart/pages/*.page.ts` Page Object instead of duplicating the locator or forcing an unrelated inheritance chain.
- Wrap a Page Object action's body in `test.step('...', async () => { ... })` (import `test` directly from `@playwright/test` inside the Page Object file — see `examples/opencart/pages/marketplace.page.ts`'s `search()`). `reporters/custom-reporter.ts` prints each `test.step()` live in the terminal/VS Code console as it runs, so a failure's last-printed step is exactly what was in flight — no need to open the HTML report or a trace just to see where a test broke.

## Fixtures

Extend Playwright's `test` with one fixture per Page Object (see `examples/opencart/fixtures/opencart.fixture.ts`), created fresh per test. Import `test`/`expect` from your fixture file in every spec instead of `@playwright/test` directly.

This project intentionally does **not** ship an authenticated/`storageState` fixture or data factories/builders — designing those (auth session reuse via `globalSetup`, realistic domain data builders, network mocking) is a `test-data-engineer` concern. If your suite needs one, that's the place to add it; this is where you'd consume it once it exists.

## Parallel execution

- `fullyParallel: true` in `playwright.config.ts` — tests run in parallel by default, across all projects/workers.
- Tests must not share mutable state. If a spec genuinely needs to run serially (e.g. it depends on side effects from a previous test), that's a smell — isolate the shared state instead. Only reach for `test.describe.configure({ mode: 'serial' })` as a deliberate, documented exception.
- Use `uniqueId()` from `utils/worker-scope.ts` (keyed off `testInfo.parallelIndex`) whenever a test creates its own data, so concurrent workers never collide.

## Retries

- `retries` is set to `2` on CI only (`retries: env.isCI ? 2 : 0`), never locally. A test that only passes on retry is a bug in the test (or the app), not something to paper over — investigate it rather than raising the retry count.
- Never add `page.waitForTimeout(...)` to chase flakiness. Use `expect(locator).toBeVisible()` / `toHaveText()` / etc., which auto-retry against the live DOM state.

## Continuous Integration

`.github/workflows/playwright.yml` runs on push/PR to `main`, nightly (`01:00 UTC`), and on demand (`workflow_dispatch`, with inputs to pick a project or a specific spec).

- **Two jobs, gated:** `quality-gates` (typecheck + `npm run lint` + a leftover `test.only()`/`describe.only()` check) must pass before the slower `e2e` job installs a browser and runs anything. Lint is `eslint.config.js` (flat config) running `typescript-eslint`'s recommended rules plus `eslint-plugin-playwright`'s recommended rules on the directories that actually touch the Playwright Page/Locator/test API — run it locally with `npm run lint`.
- **`concurrency`** cancels a stale in-flight run when a new one starts on the same branch — avoids two runs hammering the same target at once.
- **`permissions: contents: read`** at the workflow level — least privilege; nothing here needs to write to the repo. The `e2e` job overrides this to `contents: write` for itself only, because (and only because) it has a step that pushes to the `test-history` branch — see **Test history dashboard** below.
- Actions are pinned by commit SHA (with a version comment), not a mutable tag — see `.github/dependabot.yml`, which opens a PR to bump both when a new release ships.
- Both `node_modules` (skips `npm ci` entirely on a hit, not just speeds it up) and Playwright's browser binary are cached (`actions/cache`, both keyed on `package-lock.json`) between runs, in both jobs.
- The whole `playwright test` invocation is wrapped in an outer retry (`nick-fields/retry`, 2 attempts) — distinct from Playwright's own per-test `retries` above — to give any external rate limiting/flakiness a chance to clear before the next attempt. This matters concretely for the worked example (opencart.com's Cloudflare rate limiting) but is worth keeping for any real external target too.
- `.github/scripts/check-flaky-passes.js` reads the JSON reporter's per-attempt data to flag (warn, not fail) any test that only passed after a retry — surfacing exactly what the **Retries** section above says to watch for, instead of letting a green checkmark hide it.
- `.github/scripts/write-job-summary.js` posts a pass/fail/skip/flaky count table to the run's Summary page.
- `.github/scripts/publish-test-history.sh` (push-to-`main` runs only) records this run's counts and republishes the dashboard below — see the next section.

## Test history dashboard

Every push to `main` appends one record (timestamp, git SHA, branch, `TEST_ENV`, pass/fail/skip/flaky counts, duration) to a running history, and regenerates a static HTML dashboard from it — a lightweight, dependency-free alternative to standing up a third-party reporting service just to see a trend line.

- **What it shows:** total test count over time (is the suite growing?), pass rate per run, a stacked bar of passed/flaky/failed/skipped counts per run, and the most recent runs in a plain table. Flaky counts are called out in amber wherever they appear, since — per the **Retries** section above — a flaky pass is a bug to chase, not noise to ignore.
- **Where it lives:** `history.json` and `dashboard.html` on a dedicated **`test-history`** branch, not on `main` and not under `reports/` (which is git-ignored and rebuilt from scratch every CI checkout — see `.gitignore` — so it can't hold anything across runs on its own). `.github/scripts/publish-test-history.sh` has the full trade-off written out, but in short: committing straight to `main` would re-trigger this very workflow (`push: branches: [main]`) on every run just to publish a stats update. An unrelated branch that nothing else is configured to trigger on avoids that entirely.
- **How to view it:**
  - Locally: `git fetch origin test-history && git show origin/test-history:dashboard.html > /tmp/dashboard.html && open /tmp/dashboard.html` (or check out the branch directly). The file is fully static — no server, build step, or network access required to render it.
  - Via GitHub Pages: enable Pages for this repo (Settings → Pages → Source → Deploy from a branch → `test-history` / `/ (root)`, a one-time manual setting change nobody has turned on yet), then it's at `https://<owner>.github.io/<repo>/dashboard.html`.
- **Scope:** only pushes to `main` append a record (not PRs, not the nightly schedule, not `workflow_dispatch` spot-checks) — see the comment on the workflow step for why. A failing run is still recorded (`if: always()`), since a dashboard that only shows green runs would hide exactly the trend it exists to surface.
- **Growth control:** the history file is capped at the most recent 500 runs (`MAX_HISTORY_ENTRIES` in `append-test-history.js`) so it doesn't grow forever — full per-run detail (logs, traces) always still lives on that run's own Actions page/artifacts.

## Debugging & the trace viewer

- `trace: 'retain-on-failure'` is configured by default — every failed test on any run has a trace saved to `reports/test-results/.../trace.zip`, without needing to reproduce it.
- On a CI failure, download the trace artifact and open it:

  ```bash
  npx playwright show-trace path/to/trace.zip
  ```

- Locally, `npm run test:debug` opens the Playwright Inspector for step-through debugging, and `npm run test:ui` opens UI mode, which gives you a timeline, DOM snapshots, and a "time travel" view without needing a separate trace file.
- Screenshots and video are also captured `only-on-failure` / `retain-on-failure` (not for every run), so successful CI runs stay lightweight.

## Console output (`reporters/custom-reporter.ts`)

A from-scratch terminal reporter, used instead of the built-in `list`. Replaced `list` (rather than just supplementing it, which is how this started) because two things weren't achievable via `list`'s own reporter options:

- `list` prints the same test identity twice — once on its live per-test line, again in its final numbered failure summary. This reporter prints each test exactly once: one line with the project, full title, and outcome (e.g. `✘ 1 [chromium] Extension detail page › shows a Buy button and price for a commercial extension (8.8s)`).
- `list` always prints the error message (where `Expected`/`Received` live) *before* the source code frame. This reporter prints them in the other order — code location + code frame first, then the message — because `TestError`'s `location`/`snippet`/`message` are separate, stable fields, not a single blob that has to be parsed to reorder.

It also prints each `test.step()` live as it runs (see **Page Objects** above) and a clickable screenshot link on failure (`reporters/terminal-links.ts` — an OSC 8 terminal hyperlink, confirmed live that relying on a terminal to *heuristically* recognize a bare path as a link isn't reliable enough; only emitted when `process.stdout.isTTY`, so a non-interactive log doesn't get raw escape-byte clutter). The `html`/`junit`/`json` reporters are unaffected and still produce their usual artifacts under `reports/`.

## Environments (DEV/STAGE/PROD)

`TEST_ENV=dev|stage|prod` (see `config/env.ts`) picks which of `APP_DEV_BASE_URL` / `APP_STAGE_BASE_URL` / `APP_PROD_BASE_URL` the suite runs against — defaults to `prod` if unset. The resolved value feeds Playwright's native `use.baseURL` (`playwright.config.ts`), so every Page Object's `page.goto(path)` navigates relative to it — no manual URL building needed.

```bash
npm run test:dev     # TEST_ENV=dev
npm run test:stage   # TEST_ENV=stage
npm run test:prod    # TEST_ENV=prod (same as npm test)
```

All three default to `https://www.opencart.com` — the worked example's target — so `TEST_ENV` and the example suite both work out of the box with zero `.env` setup. That's not a claim that a real application has one production URL for all three environments: point `APP_DEV_BASE_URL` / `APP_STAGE_BASE_URL` / `APP_PROD_BASE_URL` at your own application's real per-environment deployments once you've replaced the example. `APP_BASE_URL`, if set, overrides all three regardless of `TEST_ENV` (commented out by default in `.env.example` — see its comment for why leaving it active would silently defeat `TEST_ENV` switching). An invalid `TEST_ENV` value fails fast with a clear error rather than silently falling back.

`.github/workflows/playwright.yml`'s `workflow_dispatch` has an `environment` input for the same choice on a manual CI run.

## Configuration reference

| Concern | Where | Notes |
|---|---|---|
| Base URL / env vars | `.env` (via `config/env.ts`) | Never read `process.env` directly in tests/pages |
| Target environment | `TEST_ENV` (via `config/env.ts`) | `dev` / `stage` / `prod`, see **Environments** above |
| Timeouts | `playwright.config.ts` (`timeout`, `expect.timeout`, `actionTimeout`, `navigationTimeout`) | Per-test/action overrides via `test.setTimeout()` if a specific test genuinely needs more |
| Browsers | `playwright.config.ts` `projects` | Chromium, Firefox, WebKit configured; add/remove as needed |
| Test discovery | `playwright.config.ts` (`testDir`, `testMatch`) | Discovers `tests/**/*.spec.ts` and `examples/**/*.spec.ts` — safe to narrow once `examples/` is deleted |
| Reports | `playwright.config.ts` `reporter` / `outputDir` | HTML + JUnit, all under `reports/` |
| Test history / dashboard | `.github/scripts/{append-test-history,generate-dashboard,publish-test-history.sh}` | Persisted on the `test-history` branch — see **Test history dashboard** above |

## Worked example (opencart.com)

`examples/opencart/` is a full worked example, not a placeholder — it targets [www.opencart.com](https://www.opencart.com/), which turns out to itself be an OpenCart storefront (it sells extensions/themes via a "Marketplace"), so it doubles as a fuller product-catalog/detail/auth example than a toy sandbox site would. It exists to demonstrate every convention in this README against a real, live, external site — including the constraints a real project genuinely runs into. **Delete this directory once you've replaced it with your own suite** (see [Using this as a template](#using-this-as-a-template)); nothing else in this repo depends on it existing (`playwright.config.ts`'s `testMatch`, `package.json`'s `lint` script, and `tsconfig.json`'s `include` all still work with an empty/missing `examples/`).

A few real, live-verified quirks worth reading before you delete it — not because they're specific to your future project, but because they're realistic examples of the *kind* of thing this framework is built to handle:

- **No conventional cart/checkout.** `route=checkout/cart` 404s on this instance. "Buy" (commercial extensions) and "Download" (free ones) are the closest equivalents, and both simply redirect a signed-out visitor to the login page — see `cart-checkout.spec.ts`.
- **`route=account/login` and `route=account/register` are Cloudflare-challenge-gated for fresh automated browser contexts.** Confirmed reproducible outside this framework (a standalone script launching plain Chromium, headless and headed, sat on Cloudflare's "Just a moment..." interstitial for 20+ seconds without it clearing). `account.spec.ts` and two tests in `home.spec.ts` are marked `.skip` for this reason — see the large comment at the top of `account.spec.ts` for the full writeup. Every other page in this suite loads normally in a fresh context. **This is a real, general lesson**: a real external target may have bot-protection that no amount of test-writing skill works around — document it and skip explicitly (with a reason), rather than silently deleting the coverage or leaving a flaky, sometimes-passing test in place.
- **Rate limiting.** Running this suite's full browser matrix (chromium + firefox + webkit) back-to-back, repeatedly, in a short window can trip opencart.com's own Cloudflare rate limiter (HTTP 1015, a temporary IP-level ban) — a real characteristic of testing a live production site, not a bug in the suite. `OpenCartBasePage.assertNotRateLimited` (`examples/opencart/pages/opencart-base.page.ts`) turns a rate-limited run's misleading "element not found" failures into an accurate, named error instead — **this pattern (fail fast with a named cause right after navigation, rather than let a symptom time out downstream) generalizes to any external dependency your own suite might hit.** Prefer a single project locally, and avoid re-running the full matrix in a tight loop.
- **Register's submit button is CAPTCHA-gated.** It stays `disabled` even once every required field has a value, until an image challenge is solved — this suite fills the form but deliberately never submits it, since it can't solve the challenge and this is opencart.com's real production account system.
