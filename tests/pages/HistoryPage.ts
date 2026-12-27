import { readFile } from 'node:fs/promises';
import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage.ts';

export class HistoryPage extends BasePage {
  readonly typeFilter: Locator;
  readonly stockFilter: Locator;
  readonly exportButton: Locator;
  readonly transactions: Locator;
  readonly emptyMessage: Locator;
  readonly noMatchMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.typeFilter = page.getByRole('combobox', { name: 'Type' });
    this.stockFilter = page.getByRole('combobox', { name: 'Stock' });
    this.exportButton = page.getByRole('button', { name: 'Export as CSV' });
    // The header row has no cells of this role, so only transactions are left.
    this.transactions = page.getByRole('row').filter({ has: page.getByRole('cell') });
    this.emptyMessage = page.getByText('No transactions yet.');
    this.noMatchMessage = page.getByText('No transactions match these filters.');
  }

  async open(): Promise<void> {
    await this.goTo('/#/history');
  }

  async filterByType(type: 'All' | 'Purchase' | 'Sale'): Promise<void> {
    await this.typeFilter.selectOption(type);
  }

  async filterByStock(name: string): Promise<void> {
    await this.stockFilter.selectOption(name);
  }

  /** Downloads the CSV file and returns its lines. The first one holds the names of the columns. */
  async exportLines(): Promise<string[]> {
    const [download] = await Promise.all([this.page.waitForEvent('download'), this.exportButton.click()]);
    return (await readFile(await download.path(), 'utf8')).split('\r\n');
  }

  /** Checks the whole list, in the order on the page. */
  async assertTransactions(expected: { type: 'Purchase' | 'Sale'; stock: string }[]): Promise<void> {
    await expect(this.transactions).toHaveText(expected.map(({ type, stock }) => new RegExp(`${type}.*${stock}`)));
  }

  async assertShown(shown: number, all: number): Promise<void> {
    await this.assertStatusMessage(`Showing ${shown} of ${all} transactions`);
  }
}
