import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage.ts';

export class StockPage extends BasePage {
  readonly sellTab: Locator;
  readonly quantityInput: Locator;
  readonly oneLessButton: Locator;
  readonly oneMoreButton: Locator;
  readonly reviewOrderButton: Locator;
  readonly owned: Locator;
  readonly orderTotal: Locator;

  readonly reviewDialog: Locator;
  readonly confirmPurchaseButton: Locator;
  readonly confirmSaleButton: Locator;
  readonly cancelButton: Locator;
  readonly dialogTotal: Locator;
  readonly cashAfterwards: Locator;

  constructor(page: Page) {
    super(page);
    const trade = page.getByRole('region', { name: 'Trade' });
    this.sellTab = trade.getByRole('link', { name: 'Sell' });
    this.quantityInput = trade.getByLabel('Quantity');
    this.oneLessButton = trade.getByRole('button', { name: 'One less' });
    this.oneMoreButton = trade.getByRole('button', { name: 'One more' });
    this.reviewOrderButton = trade.getByRole('button', { name: 'Review order' });
    this.owned = trade.getByTestId('owned');
    this.orderTotal = trade.getByTestId('estimate');

    this.reviewDialog = page.getByRole('dialog');
    this.confirmPurchaseButton = this.reviewDialog.getByRole('button', { name: 'Confirm purchase' });
    this.confirmSaleButton = this.reviewDialog.getByRole('button', { name: 'Confirm sale' });
    this.cancelButton = this.reviewDialog.getByRole('button', { name: 'Cancel' });
    this.dialogTotal = this.reviewDialog.getByTestId('dialog-total');
    this.cashAfterwards = this.reviewDialog.getByTestId('cash-after');
  }

  async open(symbol: string): Promise<void> {
    await this.goTo(`/#/stocks/${symbol}`);
  }

  /** Fills in the quantity and asks for the review. Nothing is bought or sold yet. */
  async reviewOrder(quantity: number | string): Promise<void> {
    await this.quantityInput.fill(String(quantity));
    await this.reviewOrderButton.click();
  }

  async buy(quantity: number): Promise<void> {
    await this.reviewOrder(quantity);
    await this.confirmPurchaseButton.click();
  }

  async sell(quantity: number): Promise<void> {
    await this.sellTab.click();
    await this.reviewOrder(quantity);
    await this.confirmSaleButton.click();
  }
}
