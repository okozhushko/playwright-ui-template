# tests/

Put your spec files (`*.spec.ts`) here. Follow `examples/opencart/tests/`:

- Import `test`/`expect` from your fixture file, not from `@playwright/test`.
- Tag every test `@smoke` or `@regression` (see the root README).
- Keep tests independent; `fullyParallel` is on.
