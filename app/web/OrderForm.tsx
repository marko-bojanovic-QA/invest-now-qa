import { type FormEvent, useState } from 'react';
import type { Portfolio, Side, Stock, Transaction } from './api.ts';
import { useTranslator } from './i18n.ts';
import { type Order, OrderDialog } from './OrderDialog.tsx';
import { stockLink } from './route.ts';

const MAX_QUANTITY = 1000;

interface Props {
  stock: Stock;
  side: Side;
  portfolio: Portfolio;
  refresh: () => Promise<void>;
}

const readQuantity = (text: string) => {
  const quantity = /^\d+$/.test(text.trim()) ? Number(text) : 0;
  return quantity >= 1 && quantity <= MAX_QUANTITY ? quantity : null;
};

export function OrderForm({ stock, side, portfolio, refresh }: Props) {
  const { t, errorText, money, number } = useTranslator();
  const [text, setText] = useState('1');
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<Transaction>();
  const [order, setOrder] = useState<Order>();

  const quantity = readQuantity(text);
  const owned = portfolio.holdings.find((holding) => holding.symbol === stock.symbol)?.quantity ?? 0;
  const totalCents = (quantity ?? 0) * stock.priceCents;
  const cashAfterCents = portfolio.cashCents + (side === 'BUY' ? -totalCents : totalCents);

  const change = (value: string) => {
    setText(value);
    setError(undefined);
    setDone(undefined);
  };
  const step = (by: number) => change(String(Math.min(MAX_QUANTITY, Math.max(1, (quantity ?? 1) + by))));

  // The server checks all of this again. Here it only saves the person a step.
  const review = (event: FormEvent) => {
    event.preventDefault();
    setDone(undefined);
    if (!quantity) return setError('INVALID_QUANTITY');
    if (side === 'BUY' && cashAfterCents < 0) return setError('INSUFFICIENT_FUNDS');
    if (side === 'SELL' && quantity > owned) return setError('INSUFFICIENT_SHARES');
    setError(undefined);
    setOrder({ clientOrderId: crypto.randomUUID(), side, stock, quantity, totalCents, cashAfterCents });
  };

  return (
    <section className="trade" aria-label={t('trade.label')}>
      <div className="sides" role="group" aria-label={t('trade.side')}>
        {(['BUY', 'SELL'] as const).map((value) => (
          <a
            key={value}
            href={stockLink(stock.symbol, value)}
            aria-current={side === value ? 'true' : undefined}
            onClick={() => change('1')}
          >
            {t(value === 'BUY' ? 'order.buy' : 'order.sell')}
          </a>
        ))}
      </div>

      <form onSubmit={review} noValidate>
        <label htmlFor="quantity">{t('table.quantity')}</label>
        <div className="stepper">
          <button type="button" aria-label={t('trade.less')} onClick={() => step(-1)}>
            −
          </button>
          <input
            id="quantity"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-invalid={error === 'INVALID_QUANTITY'}
            value={text}
            onChange={(event) => change(event.target.value)}
          />
          <button type="button" aria-label={t('trade.more')} onClick={() => step(1)}>
            +
          </button>
        </div>
        <dl className="lines">
          <div>
            <dt>{t('trade.owned')}</dt>
            <dd data-testid="owned">{number(owned)}</dd>
          </div>
          <div>
            <dt>{t('trade.estimate')}</dt>
            <dd data-testid="estimate">{quantity ? money(totalCents) : '–'}</dd>
          </div>
        </dl>
        {error && (
          <p role="alert" className="message error">
            {errorText(error)}
          </p>
        )}
        {done && (
          <p role="status" className="message success">
            {t(done.side === 'BUY' ? 'order.bought' : 'order.sold', {
              quantity: number(done.quantity),
              name: stock.name,
              total: money(done.totalCents),
            })}
          </p>
        )}
        <button type="submit" className="primary">
          {t('trade.review')}
        </button>
      </form>

      {order && (
        <OrderDialog
          order={order}
          onClose={() => setOrder(undefined)}
          onRejected={(code) => {
            setOrder(undefined);
            setError(code);
            void refresh();
          }}
          onDone={async (transaction) => {
            // First the new balance, so that the message never stands next to the old one.
            await refresh();
            setOrder(undefined);
            setText('1');
            setDone(transaction);
          }}
          refresh={refresh}
        />
      )}
    </section>
  );
}
