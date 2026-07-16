# fixtures/

Add your own project's fixture file(s) here (e.g. `base.fixture.ts`),
following the pattern demonstrated by `examples/opencart/fixtures/opencart.fixture.ts`:
extend Playwright's `test` with one fixture per Page Object, so specs
consume `{ myPage }` instead of hand-rolling `new MyPage(page)` everywhere.

Auth/session fixtures (e.g. a `storageState`-backed fixture via
`globalSetup`) and data factories/builders are a `test-data-engineer`
concern — this is where you'd wire one in once it exists, not where you
design it from scratch.
