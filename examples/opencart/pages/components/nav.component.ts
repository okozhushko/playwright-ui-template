import { test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

/**
 * Top navigation bar. Scoped to the `banner` landmark because the footer
 * repeats "Login" and product pages have their own "Download" link.
 */
export class NavComponent {
  readonly featuresLink: Locator;
  readonly marketplaceLink: Locator;
  readonly loginLink: Locator;
  readonly registerLink: Locator;

  constructor(page: Page) {
    const header = page.getByRole('banner');
    this.featuresLink = header.getByRole('link', { name: 'Features' });
    this.marketplaceLink = header.getByRole('link', { name: 'Marketplace' });
    this.loginLink = header.getByRole('link', { name: 'Login', exact: true });
    this.registerLink = header.getByRole('link', { name: 'Register', exact: true });
  }

  async goToMarketplace(): Promise<void> {
    await test.step('Nav: go to Marketplace', async () => {
      await this.marketplaceLink.click();
    });
  }

  async goToLogin(): Promise<void> {
    await test.step('Nav: go to Login', async () => {
      await this.loginLink.click();
    });
  }

  async goToRegister(): Promise<void> {
    await test.step('Nav: go to Register', async () => {
      await this.registerLink.click();
    });
  }
}
