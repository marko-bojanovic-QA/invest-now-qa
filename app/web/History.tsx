import { useState } from 'react';
import type { Side, Stock, Transaction } from './api.ts';
import { downloadCsv, toCsv } from './csv.ts';
import { useTranslator } from './i18n.ts';

interface Props {
  transactions: Transaction[];
  stocks: Stock[];
}

export function History({ transactions, stocks }: Props) {
  const { t, language, money, number, date } = useTranslator();
  const [side, setSide] = useState<Side | ''>('');
  const [symbol, setSymbol] = useState('');
  const nameOf = (value: string) => stocks.find((stock) => stock.symbol === value)?.name ?? value;
  const shown = transactions.filter((item) => (!side || item.side === side) && (!symbol || item.symbol === symbol));

  if (transactions.length === 0) return <p className="empty">{t('history.empty')}</p>;

  const exportCsv = () => {
    const header = [
      t('table.date'),
      t('table.type'),
      t('table.stock'),
      t('table.symbol'),
      t('table.quantity'),
      `${t('table.price')} (USD)`,
      `${t('table.total')} (USD)`,
    ];
    downloadCsv('invest-now-history.csv', toCsv(language, header, shown, (item) => [t(`side.${item.side}`), nameOf(item.symbol)]));
  };

  return (
    <>
      <div className="filters">
        <div>
          <label htmlFor="filter-type">{t('table.type')}</label>
          <select id="filter-type" value={side} onChange={(event) => setSide(event.target.value as Side | '')}>
            <option value="">{t('history.allTypes')}</option>
            <option value="BUY">{t('side.BUY')}</option>
            <option value="SELL">{t('side.SELL')}</option>
          </select>
        </div>
        <div>
          <label htmlFor="filter-stock">{t('table.stock')}</label>
          <select id="filter-stock" value={symbol} onChange={(event) => setSymbol(event.target.value)}>
            <option value="">{t('history.allStocks')}</option>
            {stocks.map((stock) => (
              <option key={stock.symbol} value={stock.symbol}>
                {stock.name}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="secondary" disabled={shown.length === 0} onClick={exportCsv}>
          {t('history.export')}
        </button>
      </div>

      <p className="muted" role="status" data-testid="history-count">
        {t('history.count', { shown: number(shown.length), all: number(transactions.length) })}
      </p>

      {shown.length === 0 ? (
        <p className="empty">{t('history.noMatch')}</p>
      ) : (
        <div className="table">
          <table>
            <thead>
              <tr>
                <th scope="col">{t('table.date')}</th>
                <th scope="col">{t('table.type')}</th>
                <th scope="col">{t('table.stock')}</th>
                <th scope="col" className="number">{t('table.quantity')}</th>
                <th scope="col" className="number">{t('table.price')}</th>
                <th scope="col" className="number">{t('table.total')}</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((item) => (
                <tr key={item.id}>
                  <td className="nowrap">{date(item.createdAt)}</td>
                  <td>{t(`side.${item.side}`)}</td>
                  <td>{nameOf(item.symbol)}</td>
                  <td className="number">{number(item.quantity)}</td>
                  <td className="number">{money(item.priceCents)}</td>
                  <td className="number">{money(item.totalCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
