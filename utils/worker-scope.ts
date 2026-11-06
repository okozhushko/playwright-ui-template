import type { TestInfo } from '@playwright/test';

/**
 * A value unique per worker and run, for tests that create their own data
 * (usernames, order IDs) so parallel workers never collide.
 */
export function uniqueId(prefix: string, testInfo: TestInfo): string {
  return `${prefix}-w${testInfo.parallelIndex}-${Date.now()}`;
}
