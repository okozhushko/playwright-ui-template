import { test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { OpenCartBasePage } from './opencart-base.page';
import { NavComponent } from './components/nav.component';

/** Extension/theme listing: this site's product catalog. */
export class MarketplacePage extends OpenCartBasePage {
  readonly nav: NavComponent;
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly sortBySelect: Locator;
  readonly resultLinks: Locator;

  constructor(page: Page) {
    super(page);
    this.nav = new NavComponent(page);
    this.heading = page.getByRole('heading', { name: 'Welcome to OpenCart Extension Store' });
    // No label, placeholder or aria-label on this input or its icon-only button.
    this.searchInput = page.locator('input[name="filter_search"]');
    this.searchButton = page.locator('#button-search');
    this.sortBySelect = page.getByLabel('Sort by');
    // Each card has a second link (around the image) whose accessible name is
    // the whole card blurb, so title links are matched by href and position.
    this.resultLinks = page.locator('p > a[href*="route=marketplace/extension/info"]');
  }

  async goto(): Promise<void> {
    await this.gotoPath('/index.php?route=marketplace/extension');
  }

  async search(term: string): Promise<void> {
    await test.step(`Search the Marketplace for "${term}"`, async () => {
      await this.searchInput.fill(term);
      await this.searchButton.click();
    });
  }

  async sortBy(option: string): Promise<void> {
    await test.step(`Sort the Marketplace results by "${option}"`, async () => {
      await this.sortBySelect.selectOption(option);
    });
  }

  /** `name` must be unique on the page: "All" also matches a license filter link. */
  async filterByCategory(name: string): Promise<void> {
    await test.step(`Filter the Marketplace by category "${name}"`, async () => {
      await this.page.getByRole('link', { name, exact: true }).click();
    });
  }
}
