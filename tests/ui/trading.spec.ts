import { expect, test } from '../fixtures.ts';

// Nordlys Energy (NLYS) costs $100.00, so the expected amounts are easy to check by hand.

test('TRD-5, TRD-8: purchase lowers cash, adds shares and keeps the total', async ({ account: _, stockPage }) => {
  await stockPage.open('NLYS');

  await stockPage.buy(5);

  await expect(stockPage.statusMessage).toHaveText('Purchase complete: 5 × Nordlys Energy for $500.00.');
  await expect(stockPage.owned).toHaveText('5');
  await expect(stockPage.cash).toHaveText('$9,500.00');
  await expect(stockPage.sharesValue).toHaveText('$500.00');
  await expect(stockPage.total).toHaveText('$10,000.00');
});

test('TRD-9, TRD-10: review shows the amounts, and cancelling it buys nothing', async ({ account: _, stockPage }) => {
  await stockPage.open('NLYS');

  await stockPage.reviewOrder(5);
  await expect(stockPage.dialogTotal).toHaveText('$500.00');
  await expect(stockPage.cashAfterwards).toHaveText('$9,500.00');
  await stockPage.cancelButton.click();

  await expect(stockPage.reviewDialog).toBeHidden();
  await expect(stockPage.owned).toHaveText('0');
  await expect(stockPage.cash).toHaveText('$10,000.00');
});

test('TRD-2: all the cash can be spent', async ({ account: _, stockPage }) => {
  await stockPage.open('NLYS');

  await stockPage.buy(100);

  await expect(stockPage.owned).toHaveText('100');
  await expect(stockPage.cash).toHaveText('$0.00');
});

test('TRD-2: purchase for more than the available cash is rejected', async ({ account: _, stockPage }) => {
  await stockPage.open('NLYS');

  await stockPage.reviewOrder(101);

  await expect(stockPage.errorMessage).toHaveText("You don't have enough cash for this purchase.");
  await expect(stockPage.reviewDialog).toBeHidden();
});

test('TRD-3: more shares than owned cannot be sold', async ({ account, stockPage }) => {
  await account.buy('NLYS', 3);
  await stockPage.open('NLYS');
  await stockPage.sellTab.click();

  await stockPage.reviewOrder(4);

  await expect(stockPage.errorMessage).toHaveText("You don't own that many shares.");
  await expect(stockPage.owned).toHaveText('3');
});

for (const quantity of ['0', '1001', '1.5', '-1', 'abc', '']) {
  test(`TRD-1: quantity "${quantity}" is rejected`, async ({ account: _, stockPage }) => {
    await stockPage.open('NLYS');

    await stockPage.reviewOrder(quantity);

    await expect(stockPage.errorMessage).toHaveText('Enter a whole number from 1 to 1,000.');
    await expect(stockPage.reviewDialog).toBeHidden();
  });
}

test('TRD-6: double click on Confirm buys once', async ({ account, stockPage }) => {
  await stockPage.open('NLYS');
  await stockPage.reviewOrder(5);

  await stockPage.confirmPurchaseButton.dblclick();

  await expect(stockPage.statusMessage).toHaveText('Purchase complete: 5 × Nordlys Energy for $500.00.');
  await expect(stockPage.cash).toHaveText('$9,500.00');
  expect(await account.transactions()).toHaveLength(1);
});

test('TRD-11: confirming again after a lost connection buys once', async ({ account, page, stockPage }) => {
  // The server gets the order, but its answer never reaches the page.
  await page.route('**/api/orders', async (route) => {
    await route.fetch();
    await route.abort();
  }, { times: 1 });
  await stockPage.open('NLYS');

  await stockPage.buy(5);
  await expect(stockPage.reviewDialog.getByRole('alert')).toContainText('The order will not go through twice.');
  await stockPage.confirmPurchaseButton.click();

  await expect(stockPage.statusMessage).toHaveText('Purchase complete: 5 × Nordlys Energy for $500.00.');
  await expect(stockPage.cash).toHaveText('$9,500.00');
  expect(await account.transactions()).toHaveLength(1);
});
