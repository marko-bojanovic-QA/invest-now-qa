import { PASSWORD } from '../Account.ts';
import { expect, test } from '../fixtures.ts';

test('Same email in capitals and with spaces cannot be registered again', {
  annotation: { type: 'rule', description: 'ACC-2' },
}, async ({ apiAccount, request }) => {
  const email = `  ${apiAccount.email.toUpperCase()} `;

  const response = await request.post('/api/auth/register', { data: { email, password: PASSWORD } });

  expect(response.status()).toBe(409);
  expect(await response.json()).toEqual({ error: 'EMAIL_TAKEN' });
});

for (const { length, status } of [
  { length: 7, status: 400 },
  { length: 8, status: 201 },
  { length: 200, status: 201 },
  { length: 201, status: 400 },
]) {
  test(`Password of ${length} characters gets status ${status}`, {
    annotation: { type: 'rule', description: 'ACC-3' },
  }, async ({ request }) => {
    const email = `length-${length}-${Date.now()}@investnow.test`;

    const response = await request.post('/api/auth/register', { data: { email, password: 'x'.repeat(length) } });

    expect(response.status()).toBe(status);
  });
}

test('A session that was signed out is refused by the server', {
  annotation: { type: 'rule', description: 'ACC-6' },
}, async ({ apiAccount: _, request }) => {
  // A copy of the cookie, as someone could have who used the same computer.
  const [{ name, value }] = (await request.storageState()).cookies;
  const headers = { cookie: `${name}=${value}` };

  await request.post('/api/auth/logout');

  const response = await request.get('/api/portfolio', { headers });
  expect(response.status()).toBe(401);
});

for (const path of ['/api/portfolio', '/api/transactions', '/api/stocks', '/api/assistant']) {
  test(`${path} cannot be read without a session`, {
    annotation: { type: 'rule', description: 'ACC-7' },
  }, async ({ request }) => {
    const response = await request.get(path);

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ error: 'UNAUTHENTICATED' });
  });
}

test('An order cannot be placed without a session', {
  annotation: { type: 'rule', description: 'ACC-7' },
}, async ({ request }) => {
  const data = { clientOrderId: 'no-session-1', side: 'BUY', symbol: 'NLYS', quantity: 1 };

  const response = await request.post('/api/orders', { data });

  expect(response.status()).toBe(401);
});

test('A purchase is not visible to another user', {
  annotation: { type: 'rule', description: 'ACC-8' },
}, async ({ apiAccount, otherAccount }) => {
  await apiAccount.buy('NLYS', 5);

  const other = await otherAccount.portfolio();

  expect(other.cashCents).toBe(1_000_000);
  expect(other.holdings).toEqual([]);
  await otherAccount.assertTransactionCount(0);
});
