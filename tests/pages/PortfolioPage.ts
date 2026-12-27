import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage.ts';

export class PortfolioPage extends BasePage {
  readonly table: Locator;
  readonly emptyMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.table = page.getByRole('table');
    this.emptyMessage = page.getByText('You don’t own any shares yet.');
  }

  async open(): Promise<void> {
    await this.goTo('/#/portfolio');
  }

  holding(name: string): Locator {
    return this.table.getByRole('row').filter({ has: this.page.getByRole('rowheader', { name }) });
  }

  async startSelling(name: string): Promise<void> {
    await this.page.getByRole('link', { name: `Sell ${name}` }).click();
  }

  async assertEmpty(): Promise<void> {
    await expect(this.emptyMessage).toBeVisible();
  }

  async assertHolding(name: string, quantity: string, price: string, value: string): Promise<void> {
    // The last cell holds the links to buy and sell.
    await expect(this.holding(name).getByRole('cell')).toHaveText([quantity, price, value, /Sell/]);
  }
}
