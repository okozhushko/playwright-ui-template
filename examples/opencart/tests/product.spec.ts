import { test, expect, FREE_EXTENSION, PAID_EXTENSION } from '../fixtures/opencart.fixture';

test.describe('Extension detail page', () => {
  test('shows a Download action, and no Buy button, for a free extension', { tag: '@regression' }, async ({
    productPage,
  }) => {
    await productPage.open(FREE_EXTENSION.id);

    await expect(productPage.heading).toHaveText(FREE_EXTENSION.name);
    await expect(productPage.downloadLink).toBeVisible();
    await expect(productPage.buyButton).toHaveCount(0);
  });

  test('shows a Buy button and price for a commercial extension', { tag: '@smoke' }, async ({ productPage }) => {
    await productPage.open(PAID_EXTENSION.id);

    await expect(productPage.heading).toHaveText(PAID_EXTENSION.name);
    await expect(productPage.buyButton).toBeVisible();
    await expect(productPage.priceValue).toContainText(PAID_EXTENSION.price);
  });

  test('prompts a signed-out visitor to log in before leaving a comment', { tag: '@regression' }, async ({
    productPage,
  }) => {
    await productPage.open(PAID_EXTENSION.id);

    await expect(productPage.loginToCommentLink).toBeVisible();
  });
});
