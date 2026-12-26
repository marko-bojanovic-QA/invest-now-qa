import { expect, test } from '../fixtures.ts';

test('ACC-4: portfolio of a new account is empty', async ({ account: _, portfolioPage }) => {
  await portfolioPage.open();

  await expect(portfolioPage.emptyMessage).toBeVisible();
});

test('TRD-4, TRD-5: bought shares are listed with quantity, price and value', async ({ account, portfolioPage }) => {
  await account.buy('HAVN', 10);

  await portfolioPage.open();

  const cells = portfolioPage.holding('Havn Shipping').getByRole('cell');
  await expect(cells).toHaveText(['10', '$45.50', '$455.00', /Sell/]);
});

test('TRD-3: selling all shares removes the stock from the portfolio', async ({ account, portfolioPage, stockPage }) => {
  await account.buy('NLYS', 3);
  await portfolioPage.open();

  await portfolioPage.startSelling('Nordlys Energy');
  await stockPage.sell(3);
  await expect(stockPage.statusMessage).toHaveText('Sale complete: 3 × Nordlys Energy for $300.00.');
  await stockPage.goToPage('Portfolio');

  await expect(portfolioPage.emptyMessage).toBeVisible();
  await expect(portfolioPage.cash).toHaveText('$10,000.00');
});
