import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { DEMO_ACCOUNT } from '../shared/demo-account.ts';
import { createUser } from './auth.ts';
import { placeOrder } from './trading.ts';

/** Creates the demo account with a few trades from last month and this month, unless it exists. */
export async function ensureDemoAccount(db: DatabaseSync): Promise<void> {
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(DEMO_ACCOUNT.email)) return;

  const userId = await createUser(db, DEMO_ACCOUNT);
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 15, 10, 30);
  const trades = [
    { side: 'BUY', symbol: 'NLYS', quantity: 5, at: lastMonth },
    { side: 'BUY', symbol: 'HAVN', quantity: 10, at: lastMonth },
    { side: 'SELL', symbol: 'HAVN', quantity: 4, at: now },
    { side: 'BUY', symbol: 'SMRB', quantity: 20, at: now },
  ];
  for (const { at, ...trade } of trades) placeOrder(db, userId, { ...trade, clientOrderId: randomUUID() }, at);
}
