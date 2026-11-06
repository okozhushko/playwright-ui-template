import { test, expect } from '../fixtures/opencart.fixture';

test.describe('Marketplace search and filters', () => {
  test.beforeEach(async ({ marketplacePage }) => {
    await marketplacePage.goto();
  });

  test('searching for a known term returns matching extensions', { tag: '@smoke' }, async ({
    marketplacePage,
    page,
  }) => {
    await marketplacePage.search('SEO');

    await expect(page).toHaveURL(/filter_search=SEO/);
    await expect(marketplacePage.resultLinks.first()).toBeVisible();
  });

  test('searching for a term with no matches returns zero results', { tag: '@regression' }, async ({ marketplacePage }) => {
    // The site shows no "no results" message; the result grid is just omitted.
    await marketplacePage.search('zzzznonexistentextensionxyz');

    await expect(marketplacePage.resultLinks).toHaveCount(0);
  });

  test('filtering by the Themes category scopes the result set', { tag: '@regression' }, async ({
    marketplacePage,
    page,
  }) => {
    await marketplacePage.filterByCategory('Themes');

    await expect(page).toHaveURL(/filter_category_id=1/);
    await expect(marketplacePage.resultLinks.first()).toBeVisible();
  });

  test('sorting by Name updates the sort order in the URL', { tag: '@regression' }, async ({ marketplacePage, page }) => {
    await marketplacePage.sortBy('Name');

    await expect(page).toHaveURL(/sort=name/);
  });
});
