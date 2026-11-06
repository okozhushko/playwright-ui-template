import type { Page } from '@playwright/test';

/**
 * Shared base for every Page Object. Holds no assertions: those belong in the
 * test, so a failure points at the test's intent rather than a helper.
 *
 * For a region reused across pages (nav bar, footer, modal), compose a
 * `<Name>Component` instead of inheriting — see
 * `examples/opencart/pages/components/nav.component.ts`.
 */
export class BasePage {
  constructor(protected readonly page: Page) {}

  /** Navigates relative to `use.baseURL` from playwright.config.ts. */
  async goto(path = '/'): Promise<void> {
    await this.page.goto(path);
  }
}
