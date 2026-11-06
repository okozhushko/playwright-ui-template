import { test, expect } from '../fixtures/opencart.fixture';

// Covers the HTTP 429 check in OpenCartBasePage.gotoPath. The response is
// mocked so the test doesn't depend on actually tripping the live limiter.
test.describe('Cloudflare rate-limit handling', () => {
  test('gotoPath fails fast with a clear message on an HTTP 429, instead of a misleading locator timeout', { tag: '@smoke' }, async ({
    page,
    openCartHomePage,
  }) => {
    await page.route('**/index.php?route=common/home', (route) =>
      route.fulfill({
        status: 429,
        contentType: 'text/html',
        body: '<html><body><h1>Error 1015</h1><h2>You are being rate limited</h2></body></html>',
      })
    );

    await expect(openCartHomePage.goto()).rejects.toThrow(
      /Blocked by Cloudflare rate limiting \(HTTP 429\)/
    );
  });

  test('gotoPath does not throw on a normal, non-429 response', { tag: '@regression' }, async ({ page, marketplacePage }) => {
    await page.route('**/index.php?route=marketplace/extension', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<html><body>ok</body></html>',
      })
    );

    await expect(marketplacePage.goto()).resolves.toBeUndefined();
  });
});
