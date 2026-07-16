# tests/

Add your own project's spec files here (`*.spec.ts`), following the same
conventions as the worked example under `examples/opencart/tests/`:

- Import `test`/`expect` from your project's fixture file (not directly from
  `@playwright/test`), so specs pick up your Page Object fixtures.
- Tag every test `{ tag: '@smoke' }` or `{ tag: '@regression' }` — see the
  root `README.md`'s "Smoke vs. regression tests" section.
- Keep tests independent and order-agnostic (`fullyParallel: true` is on by
  default — see `playwright.config.ts`).

This directory and `examples/` are both discovered by `playwright.config.ts`
(`testMatch: ['tests/**/*.spec.ts', 'examples/**/*.spec.ts']`), so specs
placed here run alongside (or, once you delete `examples/`, instead of) the
worked example.
