import { test, expect, FREE_EXTENSION, PAID_EXTENSION } from '../fixtures/opencart.fixture';

// This site has no cart (route=checkout/cart is a 404). Buy and Download send
// a signed-out visitor to the login page instead, so that redirect is the
// checkout flow under test. Only the URL is asserted: the login page itself is
// behind a Cloudflare bot challenge (see account.spec.ts).
test.describe('Buy / Download require authentication', () => {
  test('clicking Download while signed out redirects to the login page', { tag: '@regression' }, async ({
    productPage,
    page,
  }) => {
    await productPage.open(FREE_EXTENSION.id);

    await productPage.download();

    await expect(page).toHaveURL(/route=account\/login/);
  });

  test('clicking Buy while signed out redirects to the login page', { tag: '@smoke' }, async ({
    productPage,
    page,
  }) => {
    await productPage.open(PAID_EXTENSION.id);

    await productPage.buy();

    await expect(page).toHaveURL(/route=account\/login/);
  });
});
