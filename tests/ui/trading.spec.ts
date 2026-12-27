import { test } from '../fixtures.ts';

// Costs $100.00 per share, so the expected amounts are easy to check by hand.
const STOCK = { symbol: 'NLYS', name: 'Nordlys Energy' };
const PURCHASE_COMPLETE = `Purchase complete: 5 × ${STOCK.name} for $500.00.`;
const NOT_ENOUGH_CASH = "You don't have enough cash for this purchase.";
const NOT_ENOUGH_SHARES = "You don't own that many shares.";
const INVALID_QUANTITY = 'Enter a whole number from 1 to 1,000.';
const INVALID_QUANTITIES = ['0', '1001', '1.5', '-1', 'abc', ''];

test('Purchase lowers cash, adds shares and keeps the total', {
  annotation: { type: 'rule', description: 'TRD-5, TRD-8' },
}, async ({ account: _, stockPage }) => {
  await stockPage.open(STOCK.symbol);

  await stockPage.buy(5);

  await stockPage.assertStatusMessage(PURCHASE_COMPLETE);
  await stockPage.assertOwned('5');
  await stockPage.assertCash('$9,500.00');
  await stockPage.assertSharesValue('$500.00');
  await stockPage.assertTotal('$10,000.00');
});

test('Review shows the amounts, and cancelling it buys nothing', {
  annotation: { type: 'rule', description: 'TRD-9, TRD-10' },
}, async ({ account: _, stockPage }) => {
  await stockPage.open(STOCK.symbol);

  await test.step('Review the order', async () => {
    await stockPage.reviewOrder(5);
    await stockPage.assertReview('$500.00', '$9,500.00');
  });

  await test.step('Cancel it', async () => {
    await stockPage.cancelReview();
    await stockPage.assertReviewClosed();
    await stockPage.assertOwned('0');
    await stockPage.assertCash('$10,000.00');
  });
});

test('All the cash can be spent', {
  annotation: { type: 'rule', description: 'TRD-2' },
}, async ({ account: _, stockPage }) => {
  await stockPage.open(STOCK.symbol);

  await stockPage.buy(100);

  await stockPage.assertOwned('100');
  await stockPage.assertCash('$0.00');
});

test('Purchase for more than the available cash is rejected', {
  annotation: { type: 'rule', description: 'TRD-2' },
}, async ({ account: _, stockPage }) => {
  await stockPage.open(STOCK.symbol);

  await stockPage.reviewOrder(101);

  await stockPage.assertErrorMessage(NOT_ENOUGH_CASH);
  await stockPage.assertReviewClosed();
});

test('More shares than owned cannot be sold', {
  annotation: { type: 'rule', description: 'TRD-3' },
}, async ({ account, stockPage }) => {
  await account.buy(STOCK.symbol, 3);
  await stockPage.open(STOCK.symbol);
  await stockPage.openSellTab();

  await stockPage.reviewOrder(4);

  await stockPage.assertErrorMessage(NOT_ENOUGH_SHARES);
  await stockPage.assertOwned('3');
});

for (const quantity of INVALID_QUANTITIES) {
  test(`Quantity "${quantity}" is rejected`, {
    annotation: { type: 'rule', description: 'TRD-1' },
  }, async ({ account: _, stockPage }) => {
    await stockPage.open(STOCK.symbol);

    await stockPage.reviewOrder(quantity);

    await stockPage.assertErrorMessage(INVALID_QUANTITY);
    await stockPage.assertReviewClosed();
  });
}

test('Double click on Confirm buys once', {
  annotation: { type: 'rule', description: 'TRD-6' },
}, async ({ account, stockPage }) => {
  await stockPage.open(STOCK.symbol);
  await stockPage.reviewOrder(5);

  await stockPage.doubleClickConfirmPurchase();

  await stockPage.assertStatusMessage(PURCHASE_COMPLETE);
  await stockPage.assertCash('$9,500.00');
  // The page could look right while the server stored the purchase twice.
  await account.assertTransactionCount(1);
});

test('Confirming again after a lost connection buys once', {
  annotation: { type: 'rule', description: 'TRD-11' },
}, async ({ account, page, stockPage }) => {
  await stockPage.open(STOCK.symbol);

  await test.step('Lose the connection while confirming', async () => {
    // The server gets the order, but its answer never reaches the page.
    await page.route('**/api/orders', async (route) => {
      await route.fetch();
      await route.abort();
    }, { times: 1 });
    await stockPage.buy(5);
    await stockPage.assertSafeRetryOffered();
  });

  await test.step('Confirm again', async () => {
    await stockPage.confirmPurchase();
    await stockPage.assertStatusMessage(PURCHASE_COMPLETE);
    await stockPage.assertCash('$9,500.00');
    await account.assertTransactionCount(1);
  });
});
