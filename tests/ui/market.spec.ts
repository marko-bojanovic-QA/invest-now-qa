import { expect, test } from '../fixtures.ts';

test.beforeEach(async ({ account: _, marketPage }) => {
  await marketPage.open();
});

test('MKT-1, MKT-3: five companies are listed with what they do and the price per share', async ({ marketPage }) => {
  await expect(marketPage.stocks).toHaveCount(5);
  await expect(marketPage.stock('Nordlys Energy')).toContainText('Energy company.');
  await expect(marketPage.stock('Nordlys Energy')).toContainText('$100.00 per share');
});

test('NAV-1: a stock has its own address, and reload keeps it open', async ({ marketPage, stockPage, page }) => {
  await marketPage.openStock('Nordlys Energy');
  await expect(stockPage.heading).toHaveText('Nordlys Energy');
  await expect(page).toHaveURL(/#\/stocks\/NLYS$/);

  await page.reload();

  await expect(stockPage.heading).toHaveText('Nordlys Energy');
});

test('NAV-2: an unknown address opens Market', async ({ marketPage, page }) => {
  await page.goto('/#/stocks/UNKNOWN');

  await expect(marketPage.heading).toHaveText('Market');
});
