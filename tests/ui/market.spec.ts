import { expect, test } from '../fixtures.ts';

const STOCK = { symbol: 'NLYS', name: 'Nordlys Energy', description: 'Energy company.', price: '$100.00' };

test.beforeEach(async ({ account: _, marketPage }) => {
  await marketPage.open();
});

test('Five companies are listed with what they do and the price per share', {
  annotation: { type: 'rule', description: 'MKT-1, MKT-3' },
}, async ({ marketPage }) => {
  await marketPage.assertStockCount(5);
  await marketPage.assertStock(STOCK.name, STOCK.description, STOCK.price);
});

test('A stock has its own address, and reload keeps it open', {
  annotation: { type: 'rule', description: 'NAV-1' },
}, async ({ marketPage, stockPage, page }) => {
  await test.step('Open the stock', async () => {
    await marketPage.openStock(STOCK.name);
    await stockPage.assertHeading(STOCK.name);
    await expect(page).toHaveURL(new RegExp(`#/stocks/${STOCK.symbol}$`));
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await stockPage.assertHeading(STOCK.name);
  });
});

test('An unknown address opens Market', {
  annotation: { type: 'rule', description: 'NAV-2' },
}, async ({ marketPage, stockPage }) => {
  await stockPage.open('UNKNOWN');

  await marketPage.assertHeading('Market');
});
