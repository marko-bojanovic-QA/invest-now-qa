import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage.ts';

/** Signing in and creating an account are two forms at the same address. */
export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly createAccountButton: Locator;
  readonly demoAccountButton: Locator;
  readonly showRegistrationButton: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Password');
    this.signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    this.createAccountButton = page.getByRole('button', { name: 'Create account', exact: true });
    this.demoAccountButton = page.getByRole('button', { name: 'Try the demo account' });
    this.showRegistrationButton = page.getByRole('button', { name: 'New here? Create an account' });
  }

  async open(): Promise<void> {
    await this.goTo('/');
  }

  async signIn(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }

  async signInWithDemoAccount(): Promise<void> {
    await this.demoAccountButton.click();
  }

  async register(email: string, password: string): Promise<void> {
    await this.showRegistrationButton.click();
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.createAccountButton.click();
  }
}
