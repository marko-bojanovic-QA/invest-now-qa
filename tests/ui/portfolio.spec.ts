import { test } from '../fixtures.ts';

const NORDLYS = { symbol: 'NLYS', name: 'Nordlys Energy' };
const HAVN = { symbol: 'HAVN', name: 'Havn Shipping' };

test('Portfolio of a new account is empty', {
  annotation: { type: 'rule', description: 'ACC-4' },
}, async ({ account: _, portfolioPage }) => {
  await portfolioPage.open();

  await portfolioPage.assertEmpty();
});

test('Bought shares are listed with quantity, price and value', {
  annotation: { type: 'rule', description: 'TRD-4, TRD-5' },
}, async ({ account, portfolioPage }) => {
  await account.buy(HAVN.symbol, 10);

  await portfolioPage.open();

  await portfolioPage.assertHolding(HAVN.name, '10', '$45.50', '$455.00');
});

test('Selling all shares removes the stock from the portfolio', {
  annotation: { type: 'rule', description: 'TRD-3' },
}, async ({ account, portfolioPage, stockPage }) => {
  await account.buy(NORDLYS.symbol, 3);
  await portfolioPage.open();

  await test.step('Sell all shares', async () => {
    await portfolioPage.startSelling(NORDLYS.name);
    await stockPage.sell(3);
    await stockPage.assertStatusMessage(`Sale complete: 3 × ${NORDLYS.name} for $300.00.`);
  });

  await test.step('Look at the portfolio again', async () => {
    await stockPage.goToPage('Portfolio');
    await portfolioPage.assertEmpty();
    await portfolioPage.assertCash('$10,000.00');
  });
});
