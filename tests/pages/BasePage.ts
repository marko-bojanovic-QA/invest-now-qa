import { expect, type Locator, type Page } from '@playwright/test';

type PageName = 'Market' | 'Portfolio' | 'History' | 'Assistant';

/** What every page shares: the heading, the menu, the account summary and the messages. */
export abstract class BasePage {
  readonly page: Page;
  readonly heading: Locator;
  readonly menu: Locator;
  readonly signOutButton: Locator;
  readonly errorMessage: Locator;
  readonly statusMessage: Locator;
  readonly total: Locator;
  readonly cash: Locator;
  readonly sharesValue: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.menu = page.getByRole('navigation', { name: 'Main menu' });
    this.signOutButton = page.getByRole('button', { name: 'Sign out' });
    this.errorMessage = page.getByRole('alert');
    this.statusMessage = page.getByRole('status');
    // Bare amounts have no role and name of their own, so these use test ids.
    this.total = page.getByTestId('total');
    this.cash = page.getByTestId('cash');
    this.sharesValue = page.getByTestId('holdings-value');
  }

  async goToPage(name: PageName): Promise<void> {
    await this.menu.getByRole('link', { name }).click();
  }

  async switchLanguage(language: 'English' | 'Dansk'): Promise<void> {
    await this.page.getByRole('button', { name: language }).click();
  }

  async signOut(): Promise<void> {
    await this.signOutButton.click();
  }

  async assertHeading(text: string): Promise<void> {
    await expect(this.heading).toHaveText(text);
  }

  async assertCash(amount: string): Promise<void> {
    await expect(this.cash).toHaveText(amount);
  }

  async assertSharesValue(amount: string): Promise<void> {
    await expect(this.sharesValue).toHaveText(amount);
  }

  async assertTotal(amount: string): Promise<void> {
    await expect(this.total).toHaveText(amount);
  }

  async assertErrorMessage(text: string): Promise<void> {
    await expect(this.errorMessage).toHaveText(text);
  }

  async assertStatusMessage(text: string): Promise<void> {
    await expect(this.statusMessage).toHaveText(text);
  }

  protected async goTo(path: string): Promise<void> {
    await this.page.goto(path);
  }
}
