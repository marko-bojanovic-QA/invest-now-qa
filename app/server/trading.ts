import type { DatabaseSync } from 'node:sqlite';
import { inTransaction } from './db.ts';
import { AppError } from './errors.ts';

export type Side = 'BUY' | 'SELL';

export interface Transaction {
  id: number;
  side: Side;
  symbol: string;
  quantity: number;
  priceCents: number;
  totalCents: number;
  createdAt: string;
}

export interface Stock {
  symbol: string;
  name: string;
  priceCents: number;
}

interface Order {
  clientOrderId: string;
  side: Side;
  symbol: string;
  quantity: number;
}

const TRANSACTION_COLUMNS = `id, side, symbol, quantity, price_cents AS priceCents,
  total_cents AS totalCents, created_at AS createdAt`;

export function listStocks(db: DatabaseSync): Stock[] {
  return db.prepare('SELECT symbol, name, price_cents AS priceCents FROM stocks ORDER BY name').all() as unknown as Stock[];
}

export function getPortfolio(db: DatabaseSync, userId: number) {
  const user = db.prepare('SELECT email, cash_cents AS cashCents FROM users WHERE id = ?').get(userId) as {
    email: string;
    cashCents: number;
  };
  const holdings = db
    .prepare(
      `SELECT h.symbol, s.name, h.quantity, s.price_cents AS priceCents,
              h.quantity * s.price_cents AS valueCents
       FROM holdings h JOIN stocks s ON s.symbol = h.symbol
       WHERE h.user_id = ? ORDER BY s.name`,
    )
    .all(userId) as { symbol: string; name: string; quantity: number; priceCents: number; valueCents: number }[];
  const holdingsCents = holdings.reduce((sum, holding) => sum + holding.valueCents, 0);
  return { ...user, holdingsCents, totalCents: user.cashCents + holdingsCents, holdings };
}

export function listTransactions(db: DatabaseSync, userId: number): Transaction[] {
  return db
    .prepare(`SELECT ${TRANSACTION_COLUMNS} FROM transactions WHERE user_id = ? ORDER BY id DESC`)
    .all(userId) as unknown as Transaction[];
}

function readOrder(body: unknown): Order {
  const { clientOrderId, side, symbol, quantity } = (body ?? {}) as Record<string, unknown>;
  if (typeof clientOrderId !== 'string' || !/^[\w-]{8,64}$/.test(clientOrderId)) throw new AppError('INVALID_REQUEST');
  if (side !== 'BUY' && side !== 'SELL') throw new AppError('INVALID_REQUEST');
  if (typeof symbol !== 'string') throw new AppError('INVALID_REQUEST');
  if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
    throw new AppError('INVALID_QUANTITY');
  }
  return { clientOrderId, side, symbol, quantity };
}

export function placeOrder(
  db: DatabaseSync,
  userId: number,
  body: unknown,
  now = new Date(),
): { created: boolean; transaction: Transaction } {
  const order = readOrder(body);

  return inTransaction(db, () => {
    const previous = db
      .prepare(`SELECT ${TRANSACTION_COLUMNS} FROM transactions WHERE user_id = ? AND client_order_id = ?`)
      .get(userId, order.clientOrderId) as Transaction | undefined;
    if (previous) {
      const isSameOrder =
        previous.side === order.side && previous.symbol === order.symbol && previous.quantity === order.quantity;
      if (!isSameOrder) throw new AppError('ORDER_ID_REUSED');
      return { created: false, transaction: previous };
    }

    const stock = db.prepare('SELECT price_cents AS priceCents FROM stocks WHERE symbol = ?').get(order.symbol) as
      | { priceCents: number }
      | undefined;
    if (!stock) throw new AppError('UNKNOWN_SYMBOL');
    const totalCents = stock.priceCents * order.quantity;

    if (order.side === 'BUY') {
      const paid = db
        .prepare('UPDATE users SET cash_cents = cash_cents - ? WHERE id = ? AND cash_cents >= ?')
        .run(totalCents, userId, totalCents);
      if (paid.changes === 0) throw new AppError('INSUFFICIENT_FUNDS');
      db.prepare(
        `INSERT INTO holdings (user_id, symbol, quantity) VALUES (?, ?, ?)
         ON CONFLICT (user_id, symbol) DO UPDATE SET quantity = quantity + excluded.quantity`,
      ).run(userId, order.symbol, order.quantity);
    } else {
      const holding = db
        .prepare('SELECT quantity FROM holdings WHERE user_id = ? AND symbol = ?')
        .get(userId, order.symbol) as { quantity: number } | undefined;
      if (!holding || holding.quantity < order.quantity) throw new AppError('INSUFFICIENT_SHARES');
      if (holding.quantity === order.quantity) {
        db.prepare('DELETE FROM holdings WHERE user_id = ? AND symbol = ?').run(userId, order.symbol);
      } else {
        db.prepare('UPDATE holdings SET quantity = quantity - ? WHERE user_id = ? AND symbol = ?').run(
          order.quantity,
          userId,
          order.symbol,
        );
      }
      db.prepare('UPDATE users SET cash_cents = cash_cents + ? WHERE id = ?').run(totalCents, userId);
    }

    const transaction = db
      .prepare(
        `INSERT INTO transactions
           (user_id, client_order_id, side, symbol, quantity, price_cents, total_cents, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING ${TRANSACTION_COLUMNS}`,
      )
      .get(
        userId,
        order.clientOrderId,
        order.side,
        order.symbol,
        order.quantity,
        stock.priceCents,
        totalCents,
        now.toISOString(),
      ) as unknown as Transaction;
    return { created: true, transaction };
  });
}
