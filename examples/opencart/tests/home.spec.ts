import { test, expect } from '../fixtures/opencart.fixture';

test.describe('OpenCart.com homepage', () => {
  test.beforeEach(async ({ openCartHomePage }) => {
    await openCartHomePage.goto();
  });

  test('renders the hero heading and primary navigation', { tag: '@smoke' }, async ({
    openCartHomePage,
  }) => {
    await expect(openCartHomePage.heroHeading).toBeVisible();
    await expect(openCartHomePage.nav.featuresLink).toBeVisible();
    await expect(openCartHomePage.nav.marketplaceLink).toBeVisible();
    await expect(openCartHomePage.nav.loginLink).toBeVisible();
    await expect(openCartHomePage.nav.registerLink).toBeVisible();
  });

  test('navigates to the Marketplace via the top nav', { tag: '@regression' }, async ({
    openCartHomePage,
    marketplacePage,
    page,
  }) => {
    await openCartHomePage.nav.goToMarketplace();

    await expect(page).toHaveURL(/route=marketplace\/extension/);
    await expect(marketplacePage.heading).toBeVisible();
  });

  // eslint-disable-next-line playwright/no-skipped-test -- Cloudflare bot challenge, see account.spec.ts.
  test.skip('navigates to the login page via the top nav', { tag: '@regression' }, async ({
    openCartHomePage,
    openCartLoginPage,
    page,
  }) => {
    await openCartHomePage.nav.goToLogin();

    await expect(page).toHaveURL(/route=account\/login/);
    await expect(openCartLoginPage.heading).toBeVisible();
  });

  // eslint-disable-next-line playwright/no-skipped-test -- Cloudflare bot challenge, see account.spec.ts.
  test.skip('navigates to the register page via the top nav', { tag: '@regression' }, async ({
    openCartHomePage,
    openCartRegisterPage,
    page,
  }) => {
    await openCartHomePage.nav.goToRegister();

    await expect(page).toHaveURL(/route=account\/register/);
    await expect(openCartRegisterPage.heading).toBeVisible();
  });
});
