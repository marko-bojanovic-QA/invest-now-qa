import { useEffect, useRef, useState } from 'react';
import type { AccountData } from './App.tsx';
import { Assistant, type Exchange } from './Assistant.tsx';
import { CompanyMark } from './CompanyMark.tsx';
import { History } from './History.tsx';
import { useTranslator } from './i18n.ts';
import { OrderForm } from './OrderForm.tsx';
import { Overview } from './Overview.tsx';
import { pageLink, parseRoute, stockLink } from './route.ts';

interface Props {
  data: AccountData;
  hash: string;
  refresh: () => Promise<void>;
}

export function Dashboard({ data, hash, refresh }: Props) {
  const { t, about, money, number } = useTranslator();
  // Kept here so that the conversation survives a look at another page.
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const { stocks, portfolio, transactions } = data;

  const route = parseRoute(hash);
  const stock = route.page === 'stock' ? stocks.find((item) => item.symbol === route.symbol) : undefined;
  const page = route.page === 'stock' && !stock ? 'market' : route.page;
  const title = page === 'stock' ? stock!.name : t(`nav.${page}`);

  // A screen reader announces the new page, as it would after a normal page load.
  const place = stock?.symbol ?? page;
  const lastPlace = useRef(place);
  useEffect(() => {
    if (lastPlace.current === place) return;
    lastPlace.current = place;
    heading.current?.focus();
    window.scrollTo(0, 0);
  }, [place]);

  useEffect(() => {
    document.title = `${title} | Invest Now`;
  }, [title]);

  return (
    <>
      <Overview portfolio={portfolio} />

      {route.page === 'stock' && stock ? (
        <article className="stock">
          <div className="stock-info">
            <CompanyMark symbol={stock.symbol} />
            <div>
              <h1 ref={heading} tabIndex={-1}>
                {stock.name}
              </h1>
              <p className="muted">{stock.symbol}</p>
              <p>{about(stock.symbol)}</p>
              <p className="stock-price" data-testid="price">
                {money(stock.priceCents)} <span className="muted">{t('stock.perShare')}</span>
              </p>
              <a href={pageLink('market')}>{t('stock.back')}</a>
            </div>
          </div>
          <OrderForm key={stock.symbol} stock={stock} side={route.side} portfolio={portfolio} refresh={refresh} />
        </article>
      ) : (
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>
      )}

      {page === 'market' && <p className="intro">{t('market.intro')}</p>}
      {page === 'market' && (
        <ul className="stocks">
          {stocks.map((item) => (
            <li key={item.symbol}>
              <CompanyMark symbol={item.symbol} />
              <div>
                <a href={stockLink(item.symbol)}>{item.name}</a>
                <p className="muted">{about(item.symbol)}</p>
              </div>
              <span className="stock-list-price">
                {money(item.priceCents)} <small className="muted">{t('stock.perShare')}</small>
              </span>
            </li>
          ))}
        </ul>
      )}

      {page === 'portfolio' &&
        (portfolio.holdings.length === 0 ? (
          <p className="empty">
            {t('portfolio.empty')} <a href={pageLink('market')}>{t('portfolio.toMarket')}</a>
          </p>
        ) : (
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th scope="col">{t('table.stock')}</th>
                  <th scope="col" className="number">{t('table.quantity')}</th>
                  <th scope="col" className="number wide-only">{t('table.price')}</th>
                  <th scope="col" className="number">{t('table.value')}</th>
                  <th scope="col" className="number">{t('table.order')}</th>
                </tr>
              </thead>
              <tbody>
                {portfolio.holdings.map((holding) => (
                  <tr key={holding.symbol}>
                    <th scope="row">
                      <span className="with-mark">
                        <CompanyMark symbol={holding.symbol} />
                        {holding.name}
                      </span>
                    </th>
                    <td className="number">{number(holding.quantity)}</td>
                    <td className="number wide-only">{money(holding.priceCents)}</td>
                    <td className="number">{money(holding.valueCents)}</td>
                    <td className="number actions">
                      <a href={stockLink(holding.symbol)} aria-label={t('order.buyStock', { name: holding.name })}>
                        {t('order.buy')}
                      </a>
                      <a href={stockLink(holding.symbol, 'SELL')} aria-label={t('order.sellStock', { name: holding.name })}>
                        {t('order.sell')}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

      {page === 'history' && <History transactions={transactions} stocks={stocks} />}
      {page === 'assistant' && <Assistant exchanges={exchanges} setExchanges={setExchanges} onSignedOut={refresh} />}
    </>
  );
}
