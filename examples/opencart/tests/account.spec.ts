import { test, expect } from '../fixtures/opencart.fixture';
import { uniqueId } from '../../../utils/worker-scope';

// SKIPPED: route=account/login and route=account/register serve a Cloudflare
// bot challenge ("Just a moment...") to every fresh automated browser context,
// headless or headed, and it never clears on its own. Running these needs
// infrastructure outside this suite, such as a pre-warmed storageState with a
// cf_clearance cookie or an allowlisted runner.
//
// There are no test accounts on this production site, so coverage stops at
// the invalid-credentials path and the registration form up to submit.
// eslint-disable-next-line playwright/no-skipped-test -- Cloudflare bot challenge, see the comment above.
test.describe.skip('Login', { tag: '@regression' }, () => {
  test.beforeEach(async ({ openCartLoginPage }) => {
    await openCartLoginPage.goto();
  });

  test('renders the login form', async ({ openCartLoginPage }) => {
    await expect(openCartLoginPage.heading).toBeVisible();
    await expect(openCartLoginPage.emailInput).toBeVisible();
    await expect(openCartLoginPage.passwordInput).toBeVisible();
    await expect(openCartLoginPage.loginButton).toBeVisible();
  });

  test('shows an error alert for invalid credentials', async ({ openCartLoginPage }, testInfo) => {
    const email = `invalid-${uniqueId('user', testInfo)}@example.com`;

    await openCartLoginPage.login(email, 'not-the-right-password');

    await expect(openCartLoginPage.alert.container).toContainText(
      'No match for E-Mail and/or Password.'
    );
    await expect(openCartLoginPage.heading).toBeVisible();
  });

  test('links to the registration page for visitors without an account', async ({
    openCartLoginPage,
    openCartRegisterPage,
    page,
  }) => {
    await openCartLoginPage.createAccountLink.click();

    await expect(page).toHaveURL(/route=account\/register/);
    await expect(openCartRegisterPage.heading).toBeVisible();
  });
});

// eslint-disable-next-line playwright/no-skipped-test -- Cloudflare bot challenge, see the comment above.
test.describe.skip('Registration form', { tag: '@regression' }, () => {
  test.beforeEach(async ({ openCartRegisterPage }) => {
    await openCartRegisterPage.goto();
  });

  test('renders every required field', async ({ openCartRegisterPage }) => {
    await expect(openCartRegisterPage.heading).toBeVisible();
    await expect(openCartRegisterPage.usernameInput).toBeVisible();
    await expect(openCartRegisterPage.firstNameInput).toBeVisible();
    await expect(openCartRegisterPage.lastNameInput).toBeVisible();
    await expect(openCartRegisterPage.emailInput).toBeVisible();
    await expect(openCartRegisterPage.countrySelect).toBeVisible();
    await expect(openCartRegisterPage.passwordInput).toBeVisible();
  });

  test('the Register button stays disabled until required fields are filled', async ({
    openCartRegisterPage,
  }) => {
    await expect(openCartRegisterPage.registerButton).toBeDisabled();
  });

  test('filling every required field surfaces the CAPTCHA gate instead of enabling submit', async ({
    openCartRegisterPage,
  }, testInfo) => {
    const id = uniqueId('pw-test', testInfo);

    await openCartRegisterPage.fillRequiredFields({
      username: id,
      firstName: 'Playwright',
      lastName: 'Test',
      email: `${id}@example.com`,
      country: 'United States',
      password: 'SuperSecret123!',
    });

    // The CAPTCHA, not client-side validation, is what keeps Register disabled.
    await expect(openCartRegisterPage.captchaPrompt).toBeVisible();
    await expect(openCartRegisterPage.registerButton).toBeDisabled();
  });
});
