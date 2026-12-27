import { expect, test } from '../fixtures.ts';

// Amounts are in cents. Nordlys Energy (NLYS) costs 10000, which is $100.00.

test('The same order sent twice at once is executed once', {
  annotation: { type: 'rule', description: 'TRD-6' },
}, async ({ apiAccount }) => {
  const order = { clientOrderId: 'same-order-1', side: 'BUY', symbol: 'NLYS', quantity: 5 } as const;

  const responses = await Promise.all([apiAccount.placeOrder(order), apiAccount.placeOrder(order)]);

  expect(responses.map((response) => response.status()).sort()).toEqual([200, 201]);
  await apiAccount.assertCash(950_000);
  await apiAccount.assertTransactionCount(1);
});

test('An order ID cannot be reused for a different order', {
  annotation: { type: 'rule', description: 'TRD-7' },
}, async ({ apiAccount }) => {
  await apiAccount.placeOrder({ clientOrderId: 'reused-id-1', side: 'BUY', symbol: 'NLYS', quantity: 5 });

  const response = await apiAccount.placeOrder({ clientOrderId: 'reused-id-1', side: 'BUY', symbol: 'NLYS', quantity: 6 });

  expect(response.status()).toBe(409);
  expect(await response.json()).toEqual({ error: 'ORDER_ID_REUSED' });
  await apiAccount.assertCash(950_000);
});

test('Orders sent at the same time cannot spend the same cash twice', {
  annotation: { type: 'rule', description: 'TRD-2' },
}, async ({ apiAccount }) => {
  const order = { side: 'BUY', symbol: 'NLYS', quantity: 60 } as const;

  const responses = await Promise.all([1, 2, 3, 4].map(() => apiAccount.placeOrder(order)));

  expect(responses.map((response) => response.status()).sort()).toEqual([201, 409, 409, 409]);
  await apiAccount.assertCash(400_000);
});

test('A rejected sale changes nothing', {
  annotation: { type: 'rule', description: 'TRD-5' },
}, async ({ apiAccount }) => {
  await apiAccount.buy('NLYS', 3);

  const response = await apiAccount.placeOrder({ side: 'SELL', symbol: 'NLYS', quantity: 4 });

  expect(await response.json()).toEqual({ error: 'INSUFFICIENT_SHARES' });
  const portfolio = await apiAccount.portfolio();
  expect(portfolio.cashCents).toBe(970_000);
  expect(portfolio.holdings).toEqual([expect.objectContaining({ symbol: 'NLYS', quantity: 3 })]);
  await apiAccount.assertTransactionCount(1);
});

// The page cannot send these, but someone who calls the API directly can.
for (const quantity of [0, -5, 1.5, 1001, '5', null]) {
  test(`Quantity ${JSON.stringify(quantity)} is rejected`, {
    annotation: { type: 'rule', description: 'TRD-1' },
  }, async ({ apiAccount }) => {
    const response = await apiAccount.placeOrder({ side: 'BUY', symbol: 'SMRB', quantity });

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: 'INVALID_QUANTITY' });
  });
}
