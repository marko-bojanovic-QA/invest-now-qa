import type { Portfolio } from './api.ts';
import { companyColor } from './CompanyMark.tsx';
import { useTranslator } from './i18n.ts';

/** The whole account as one band: every dollar is either cash or shares, so its length never changes. */
export function Overview({ portfolio }: { portfolio: Portfolio }) {
  const { t, money } = useTranslator();
  return (
    <section className="overview" aria-label={t('summary.label')}>
      <dl>
        <div className="overview-total">
          <dt>{t('summary.total')}</dt>
          <dd data-testid="total">{money(portfolio.totalCents)}</dd>
        </div>
        <div>
          <dt>{t('summary.cash')}</dt>
          <dd data-testid="cash">{money(portfolio.cashCents)}</dd>
        </div>
        <div>
          <dt>{t('summary.holdings')}</dt>
          <dd data-testid="holdings-value">{money(portfolio.holdingsCents)}</dd>
        </div>
      </dl>
      <div className="band" aria-hidden="true">
        <span className="band-cash" style={{ flexGrow: portfolio.cashCents }} />
        {portfolio.holdings.map((holding) => (
          <span
            key={holding.symbol}
            style={{ flexGrow: holding.valueCents, background: companyColor(holding.symbol) }}
          />
        ))}
      </div>
      <ul className="legend">
        <li>
          <i className="band-cash" /> {t('summary.cash')}
        </li>
        {portfolio.holdings.map((holding) => (
          <li key={holding.symbol}>
            <i style={{ background: companyColor(holding.symbol) }} /> {holding.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
