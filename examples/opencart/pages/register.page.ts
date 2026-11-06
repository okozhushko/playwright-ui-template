import { test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { OpenCartBasePage } from './opencart-base.page';

/**
 * Register stays disabled until an image CAPTCHA is solved, and this is the
 * site's real account system, so the suite fills the form but never submits.
 */
export class OpenCartRegisterPage extends OpenCartBasePage {
  readonly heading: Locator;
  readonly usernameInput: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly countrySelect: Locator;
  readonly passwordInput: Locator;
  readonly registerButton: Locator;
  /** Appears once every required field has a value. */
  readonly captchaPrompt: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Register for OpenCart account' });
    this.usernameInput = page.getByRole('textbox', { name: '* Username' });
    this.firstNameInput = page.getByRole('textbox', { name: '* First Name' });
    this.lastNameInput = page.getByRole('textbox', { name: '* Last Name' });
    this.emailInput = page.getByRole('textbox', { name: '* E-Mail' });
    this.countrySelect = page.getByRole('combobox', { name: '* Country' });
    this.passwordInput = page.getByRole('textbox', { name: '* Password' });
    // Desktop and mobile variants, as on the login page.
    this.registerButton = page.getByRole('button', { name: 'Register' }).first();
    this.captchaPrompt = page.getByText('Click or touch the');
  }

  async goto(): Promise<void> {
    await this.gotoPath('/index.php?route=account/register');
  }

  async fillRequiredFields(details: {
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    country: string;
    password: string;
  }): Promise<void> {
    await test.step(`Fill the registration form for "${details.username}"`, async () => {
      await this.usernameInput.fill(details.username);
      await this.firstNameInput.fill(details.firstName);
      await this.lastNameInput.fill(details.lastName);
      await this.emailInput.fill(details.email);
      await this.countrySelect.selectOption(details.country);
      await this.passwordInput.fill(details.password);
    });
  }
}
