import { PASSWORD } from '../Account.ts';
import { expect, test } from '../fixtures.ts';
import { query } from './database.ts';

// These tests look behind the API: is what was stored right, and does it agree with itself?

test('A purchase is stored in the cash, the shares and the transactions', {
  annotation: { type: 'rule', description: 'TRD-5' },
}, async ({ apiAccount }) => {
  await apiAccount.buy('NLYS', 5);

  const rows = await query(
    `SELECT u.cash_cents, h.quantity AS shares, t.side, t.quantity, t.price_cents, t.total_cents
     FROM users u
     JOIN holdings h ON h.user_id = u.id
     JOIN transactions t ON t.user_id = u.id AND t.symbol = h.symbol
     WHERE u.email = ?`,
    apiAccount.email,
  );

  expect(rows).toEqual([
    { cash_cents: 950_000, shares: 5, side: 'BUY', quantity: 5, price_cents: 10_000, total_cents: 50_000 },
  ]);
});

test('Selling all shares leaves no row for the stock', {
  annotation: { type: 'rule', description: 'TRD-3' },
}, async ({ apiAccount }) => {
  await apiAccount.buy('NLYS', 5);

  await apiAccount.sell('NLYS', 5);

  const holdings = await query(
    'SELECT h.symbol FROM holdings h JOIN users u ON u.id = h.user_id WHERE u.email = ?',
    apiAccount.email,
  );
  expect(holdings).toEqual([]);
});

test('A rejected purchase leaves no transaction', {
  annotation: { type: 'rule', description: 'TRD-5' },
}, async ({ apiAccount }) => {
  const response = await apiAccount.placeOrder({ side: 'BUY', symbol: 'NLYS', quantity: 101 });
  expect(response.status()).toBe(409);

  const transactions = await query(
    'SELECT t.id FROM transactions t JOIN users u ON u.id = t.user_id WHERE u.email = ?',
    apiAccount.email,
  );

  expect(transactions).toEqual([]);
});

// The next two go over the accounts of all tests, so they get stronger with every test that trades.

test('Cash of every account follows from its transactions', {
  annotation: { type: 'rule', description: 'TRD-4, TRD-5' },
}, async ({ apiAccount }) => {
  await apiAccount.buy('HAVN', 7);
  await apiAccount.sell('HAVN', 2);

  const wrongAccounts = await query(
    `SELECT u.email, u.cash_cents
     FROM users u
     LEFT JOIN transactions t ON t.user_id = u.id
     GROUP BY u.id
     HAVING u.cash_cents != 1000000 - COALESCE(SUM(CASE t.side WHEN 'BUY' THEN t.total_cents ELSE -t.total_cents END), 0)`,
  );

  expect(wrongAccounts).toEqual([]);
});

test('Shares of every account follow from its transactions', {
  annotation: { type: 'rule', description: 'TRD-5' },
}, async ({ apiAccount }) => {
  await apiAccount.buy('SMRB', 9);
  await apiAccount.sell('SMRB', 4);

  const wrongShares = await query(
    `SELECT t.user_id, t.symbol, COALESCE(h.quantity, 0) AS stored
     FROM transactions t
     LEFT JOIN holdings h ON h.user_id = t.user_id AND h.symbol = t.symbol
     GROUP BY t.user_id, t.symbol
     HAVING stored != SUM(CASE t.side WHEN 'BUY' THEN t.quantity ELSE -t.quantity END)`,
  );

  expect(wrongShares).toEqual([]);
});

test('The password is not stored as it was typed', {
  annotation: { type: 'rule', description: 'ACC-10' },
}, async ({ apiAccount }) => {
  const [user] = await query('SELECT password_hash FROM users WHERE email = ?', apiAccount.email);

  expect(user.password_hash).toMatch(/^[0-9a-f]+:[0-9a-f]+$/);
  expect(user.password_hash).not.toContain(PASSWORD);
});
