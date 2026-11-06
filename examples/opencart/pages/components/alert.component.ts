import type { Locator, Page } from '@playwright/test';

/** Form-level error banner, e.g. after a failed login. */
export class AlertComponent {
  readonly container: Locator;

  constructor(page: Page) {
    // A plain <div class="alert alert-danger"> with no role or label.
    this.container = page.locator('.alert-danger');
  }
}
