# fixtures/

Put your fixture file(s) here, e.g. `base.fixture.ts`. Follow
`examples/opencart/fixtures/opencart.fixture.ts`: extend Playwright's `test`
with one fixture per Page Object, so specs receive `{ myPage }` instead of
calling `new MyPage(page)` themselves.

Auth (`storageState` via `globalSetup`) and data builders are not included;
add them here when your suite needs them.
