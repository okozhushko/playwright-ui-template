import { test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { OpenCartBasePage } from './opencart-base.page';
import { AlertComponent } from './components/alert.component';

export class OpenCartLoginPage extends OpenCartBasePage {
  readonly alert: AlertComponent;
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly createAccountLink: Locator;

  constructor(page: Page) {
    super(page);
    this.alert = new AlertComponent(page);
    this.heading = page.getByRole('heading', { name: 'Log in to your OpenCart account' });
    this.emailInput = page.getByRole('textbox', { name: 'Email', exact: true });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    // The theme renders a desktop and a mobile "Login" button; the first is
    // the one visible at desktop viewports.
    this.loginButton = page.getByRole('button', { name: 'Login' }).first();
    this.createAccountLink = page.getByRole('link', { name: 'Create an OpenCart account' });
  }

  async goto(): Promise<void> {
    await this.gotoPath('/index.php?route=account/login');
  }

  async login(email: string, password: string): Promise<void> {
    await test.step(`Log in as "${email}"`, async () => {
      await this.emailInput.fill(email);
      await this.passwordInput.fill(password);
      await this.loginButton.click();
    });
  }
}
