import { test as base } from '@playwright/test';
import { OpenCartHomePage } from '../pages/home.page';
import { MarketplacePage } from '../pages/marketplace.page';
import { ProductPage } from '../pages/product.page';
import { OpenCartLoginPage } from '../pages/login.page';
import { OpenCartRegisterPage } from '../pages/register.page';

type Fixtures = {
  openCartHomePage: OpenCartHomePage;
  marketplacePage: MarketplacePage;
  productPage: ProductPage;
  openCartLoginPage: OpenCartLoginPage;
  openCartRegisterPage: OpenCartRegisterPage;
};

export const test = base.extend<Fixtures>({
  openCartHomePage: async ({ page }, use) => {
    await use(new OpenCartHomePage(page));
  },
  marketplacePage: async ({ page }, use) => {
    await use(new MarketplacePage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  openCartLoginPage: async ({ page }, use) => {
    await use(new OpenCartLoginPage(page));
  },
  openCartRegisterPage: async ({ page }, use) => {
    await use(new OpenCartRegisterPage(page));
  },
});

export { expect } from '@playwright/test';

// Long-lived listings, pinned by ID so tests don't depend on Featured/Recent ordering.
export const FREE_EXTENSION = { id: 32336, name: 'Facebook for OpenCart' };
export const PAID_EXTENSION = { id: 21842, name: 'Pro Email Template', price: '$49.00' };
