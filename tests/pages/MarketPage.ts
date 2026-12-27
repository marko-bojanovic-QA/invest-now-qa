import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage.ts';

export class MarketPage extends BasePage {
  readonly stocks: Locator;

  constructor(page: Page) {
    super(page);
    // The account summary has a list too, but without links.
    this.stocks = page.getByRole('listitem').filter({ has: page.getByRole('link') });
  }

  async open(): Promise<void> {
    await this.goTo('/#/market');
  }

  stock(name: string): Locator {
    return this.stocks.filter({ has: this.page.getByRole('link', { name }) });
  }

  async openStock(name: string): Promise<void> {
    await this.stocks.getByRole('link', { name }).click();
  }

  async assertStockCount(count: number): Promise<void> {
    await expect(this.stocks).toHaveCount(count);
  }

  async assertStock(name: string, description: string, price: string): Promise<void> {
    await expect(this.stock(name)).toContainText(description);
    await expect(this.stock(name)).toContainText(`${price} per share`);
  }
}
