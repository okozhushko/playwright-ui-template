import { test } from '@playwright/test';
import type { Response } from '@playwright/test';
import { BasePage } from '../../../pages/base.page';

export class OpenCartBasePage extends BasePage {
  protected async gotoPath(path: string): Promise<void> {
    await test.step(`Navigate to ${path}`, async () => {
      const response = await this.page.goto(path);
      this.assertNotRateLimited(response);
    });
  }

  // Cloudflare serves its rate-limit page (HTTP 429, "Error 1015") as a
  // complete response, so goto() succeeds and every later locator times out
  // as if a selector were broken. Fail here with the real cause.
  private assertNotRateLimited(response: Response | null): void {
    if (response?.status() === 429) {
      throw new Error(
        `Blocked by Cloudflare rate limiting (HTTP 429) while navigating to ${response.url()}. ` +
          'Re-run later or reduce concurrent workers against this host.'
      );
    }
  }
}
