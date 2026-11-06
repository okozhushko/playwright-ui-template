import { test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { OpenCartBasePage } from './opencart-base.page';
import { NavComponent } from './components/nav.component';

/**
 * A Marketplace extension's detail page. Paid extensions show Buy + price;
 * free ones show Download instead.
 */
export class ProductPage extends OpenCartBasePage {
  readonly nav: NavComponent;
  readonly heading: Locator;
  readonly buyButton: Locator;
  readonly priceValue: Locator;
  readonly downloadLink: Locator;
  readonly loginToCommentLink: Locator;

  constructor(page: Page) {
    super(page);
    this.nav = new NavComponent(page);
    // The second level-3 heading is "What customers say about <name>".
    this.heading = page.getByRole('heading', { level: 3 }).first();
    this.buyButton = page.getByRole('button', { name: 'Buy' });
    // Just the "$49.00" value, not the label column of the #price row, so a
    // mismatch prints one line instead of the row's whitespace.
    this.priceValue = page.locator('#price').getByText(/^\$/);
    // The site nav has a "Download" link with the same accessible name.
    this.downloadLink = page.locator('a[href*="route=marketplace/download"]');
    this.loginToCommentLink = page.getByRole('link', { name: 'Login my OpenCart Account' });
  }

  // Not an override of BasePage.goto(path?): this page needs an ID.
  async open(extensionId: number): Promise<void> {
    await this.gotoPath(`/index.php?route=marketplace/extension/info&extension_id=${extensionId}`);
  }

  async buy(): Promise<void> {
    await test.step('Click Buy', async () => {
      await this.buyButton.click();
    });
  }

  async download(): Promise<void> {
    await test.step('Click Download', async () => {
      await this.downloadLink.click();
    });
  }
}
