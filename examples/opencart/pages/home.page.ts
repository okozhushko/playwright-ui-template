import type { Locator, Page } from '@playwright/test';
import { OpenCartBasePage } from './opencart-base.page';
import { NavComponent } from './components/nav.component';

/** The marketing homepage. The Marketplace plays the product-catalog role on this site. */
export class OpenCartHomePage extends OpenCartBasePage {
  readonly nav: NavComponent;
  readonly heroHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.nav = new NavComponent(page);
    this.heroHeading = page.getByRole('heading', {
      name: 'The best open-source and FREE eCommerce platform',
    });
  }

  async goto(): Promise<void> {
    await this.gotoPath('/index.php?route=common/home');
  }
}
