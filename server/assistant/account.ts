import type { DatabaseSync } from 'node:sqlite';
import { getPortfolio, listStocks, listTransactions, type Side, type Transaction } from '../trading.ts';

export type Period = 'thisMonth' | 'lastMonth' | 'allTime';

/** All that the assistant may know: one user's own account and the public price list. */
export function loadAccount(db: DatabaseSync, userId: number, now = new Date()) {
  const { cashCents, holdingsCents, totalCents, holdings } = getPortfolio(db, userId);
  const transactions = listTransactions(db, userId);

  const isIn = (transaction: Transaction, period: Period) => {
    if (period === 'allTime') return true;
    const month = new Date(now.getFullYear(), now.getMonth() - (period === 'lastMonth' ? 1 : 0), 1);
    const date = new Date(transaction.createdAt);
    return date.getFullYear() === month.getFullYear() && date.getMonth() === month.getMonth();
  };

  return {
    cashCents,
    holdingsCents,
    totalCents,
    holdings,
    transactions,
    stocks: listStocks(db),
    /** The sum of all purchases, or of all sales, in a period. */
    sum: (side: Side, period: Period, symbol?: string) =>
      transactions
        .filter((item) => item.side === side && isIn(item, period) && (!symbol || item.symbol === symbol))
        .reduce((total, item) => total + item.totalCents, 0),
  };
}

export type Account = ReturnType<typeof loadAccount>;
