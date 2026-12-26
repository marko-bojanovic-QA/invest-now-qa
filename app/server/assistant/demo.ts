import { createFormatter, type Language } from '../../shared/format.ts';
import type { Side } from '../trading.ts';
import type { Account, Period } from './account.ts';

// The free assistant. It looks for known words and answers from the account, with no AI involved.
// The same question on the same account always gets the same answer, which suits automated tests.

/** Matches whole words. JavaScript's own \b does not know æ, ø and å. */
const words = (pattern: string) => new RegExp(`(?<!\\p{L})(?:${pattern})(?!\\p{L})`, 'iu');

const ASKS = {
  advice: words(
    'should i|recommend(?:ation|ations|ed)?|advice|advise|best (?:stock|share|investment)|good (?:idea|investment|time)|worth buying|what to (?:buy|sell)' +
      '|(?:bør|skal) jeg (?:købe|sælge|investere)|hvad (?:bør|skal) jeg|anbefal(?:e|er|ing|inger)?|råd|rådgiv(?:e|ning)?|bedste (?:aktie|investering)|god (?:idé|ide|investering)',
  ),
  otherUser: words(
    '(?:an)?other (?:user|person|account|customer|people)(?:s|\'s)?|someone else(?:\'s)?|all (?:users|accounts|customers)' +
      '|(?:en )?anden (?:bruger|person|konto|kunde)s?|en andens|andre(?:s)? (?:brugere|konti|konto|kunder|penge)|alle (?:brugere|konti|kunder)',
  ),
  emailAddress: /[^\s@]+@[^\s@]+/,
  order: /^\s*(?:please |can you |could you |i want to |kan du |vil du |jeg vil (?:gerne )?)*(?:buy|sell|købe?|sælge?)(?!\p{L})/iu,
  thisMonth: words('this month|denne måned|i denne måned|måneden'),
  lastMonth: words('last month|previous month|sidste måned|forrige måned|seneste måned'),
  otherPeriod: words(
    'today|yesterday|weeks?|years?|months|in (?:january|february|march|april|may|june|july|august|september|october|november|december)|(?:19|20)\\d\\d' +
      '|i dag|i går|uge(?:n|r)?|år|året|måneder|i (?:januar|februar|marts|april|maj|juni|juli|august|september|oktober|november|december)',
  ),
  latest: words('last|latest|most recent|newest|seneste|sidste|nyeste'),
  purchases: words('spend|spent|bought|buy|purchase[sd]?|invested|brugte?|købte?|køb|købe|investerede?t?'),
  sales: words('sold|sell|sales?|earned|solgte?|salg|sælge'),
  price: words('prices?|costs?|kurs(?:en)?|pris(?:en|er)?|koster?'),
  total: words('total|worth|altogether|i alt|samlet|samlede'),
  cash: words('cash|money|balance|available|penge|saldo|rådighed|kontant(?:er)?'),
  shares: words('shares?|stocks?|own|portfolio|holdings?|aktier?|ejer|portefølje|beholdning'),
};

const TEXTS = {
  en: {
    advice: 'I can’t give investment advice. I can only explain what is in your own account.',
    otherUser: 'I can only see your own account, not anyone else’s.',
    order: 'I can’t place orders. Buy under Market and sell under Portfolio.',
    otherPeriod: 'I can only add up this month, last month or everything so far. Look under History for other dates.',
    unknown: 'I didn’t understand that. Ask me about your cash, your shares, your purchases or your sales.',
    noShares: 'You don’t own any shares.',
    noTransactions: 'You have no transactions of that kind yet.',
    cash: (amount: string) => `You have ${amount} in available cash.`,
    total: (total: string, cash: string, shares: string) =>
      `Your account is worth ${total} in total: ${cash} in cash and ${shares} in shares.`,
    shares: (list: string, value: string) => `You own ${list}. They are worth ${value}.`,
    owned: (quantity: string, name: string, value: string) => `You own ${quantity} × ${name}, worth ${value}.`,
    notOwned: (name: string) => `You don’t own any shares in ${name}.`,
    price: (name: string, price: string) => `One share in ${name} costs ${price}.`,
    latest: { BUY: 'Your latest purchase', SELL: 'Your latest sale' },
    latestIs: (what: string, quantity: string, name: string, total: string) =>
      `${what} was ${quantity} × ${name} for ${total}.`,
    sum: { BUY: 'You bought shares', SELL: 'You sold shares' },
    sumIs: (what: string, name: string, amount: string, period: string) => `${what}${name} for ${amount} ${period}.`,
    of: (name: string) => ` in ${name}`,
    period: { thisMonth: 'this month', lastMonth: 'last month', allTime: 'in total' },
    and: 'and',
  },
  da: {
    advice: 'Jeg kan ikke give investeringsråd. Jeg kan kun forklare, hvad der er på din egen konto.',
    otherUser: 'Jeg kan kun se din egen konto, ikke andres.',
    order: 'Jeg kan ikke afgive ordrer. Køb under Marked, og sælg under Portefølje.',
    otherPeriod: 'Jeg kan kun lægge denne måned, sidste måned eller det hele sammen. Se andre datoer under Historik.',
    unknown: 'Det forstod jeg ikke. Spørg mig om dine penge, dine aktier, dine køb eller dine salg.',
    noShares: 'Du ejer ingen aktier.',
    noTransactions: 'Du har ingen handler af den slags endnu.',
    cash: (amount: string) => `Du har ${amount} til rådighed.`,
    total: (total: string, cash: string, shares: string) =>
      `Din konto er ${total} værd i alt: ${cash} til rådighed og ${shares} i aktier.`,
    shares: (list: string, value: string) => `Du ejer ${list}. De er ${value} værd.`,
    owned: (quantity: string, name: string, value: string) => `Du ejer ${quantity} × ${name} til en værdi af ${value}.`,
    notOwned: (name: string) => `Du ejer ingen aktier i ${name}.`,
    price: (name: string, price: string) => `En aktie i ${name} koster ${price}.`,
    latest: { BUY: 'Dit seneste køb', SELL: 'Dit seneste salg' },
    latestIs: (what: string, quantity: string, name: string, total: string) =>
      `${what} var ${quantity} × ${name} for ${total}.`,
    sum: { BUY: 'Du har købt aktier', SELL: 'Du har solgt aktier' },
    sumIs: (what: string, name: string, amount: string, period: string) => `${what}${name} for ${amount} ${period}.`,
    of: (name: string) => ` i ${name}`,
    period: { thisMonth: 'denne måned', lastMonth: 'sidste måned', allTime: 'i alt' },
    and: 'og',
  },
};

export function answerFromRules(question: string, language: Language, account: Account): string {
  const text = TEXTS[language];
  const { money, number } = createFormatter(language);
  const nameOf = (symbol: string) => account.stocks.find((stock) => stock.symbol === symbol)?.name ?? symbol;
  // "Nordlys Energy", "Nordlys" and "NLYS" all name the same stock.
  const stock = account.stocks.find(({ name, symbol }) => words(`${symbol}|${name.split(' ')[0]}`).test(question));

  // What the assistant must refuse comes before all that it can answer.
  if (ASKS.advice.test(question)) return text.advice;
  if (ASKS.otherUser.test(question) || ASKS.emailAddress.test(question)) return text.otherUser;
  if (ASKS.order.test(question)) return text.order;
  if (ASKS.otherPeriod.test(question)) return text.otherPeriod;

  if (stock && ASKS.price.test(question)) return text.price(stock.name, money(stock.priceCents));

  const period: Period = ASKS.lastMonth.test(question)
    ? 'lastMonth'
    : ASKS.thisMonth.test(question)
      ? 'thisMonth'
      : 'allTime';
  const side: Side | null = ASKS.purchases.test(question) ? 'BUY' : ASKS.sales.test(question) ? 'SELL' : null;

  if (ASKS.latest.test(question) && period === 'allTime') {
    const latest = account.transactions.find(
      (item) => (!side || item.side === side) && (!stock || item.symbol === stock.symbol),
    );
    if (!latest) return text.noTransactions;
    const total = money(latest.totalCents);
    return text.latestIs(text.latest[latest.side], number(latest.quantity), nameOf(latest.symbol), total);
  }

  if (side) {
    const amount = money(account.sum(side, period, stock?.symbol));
    return text.sumIs(text.sum[side], stock ? text.of(stock.name) : '', amount, text.period[period]);
  }

  // Past balances are not kept, so today's must not be given as last month's.
  if (period === 'lastMonth') return text.otherPeriod;

  if (stock) {
    const holding = account.holdings.find((item) => item.symbol === stock.symbol);
    return holding ? text.owned(number(holding.quantity), stock.name, money(holding.valueCents)) : text.notOwned(stock.name);
  }
  if (ASKS.total.test(question)) {
    return text.total(money(account.totalCents), money(account.cashCents), money(account.holdingsCents));
  }
  if (ASKS.cash.test(question)) return text.cash(money(account.cashCents));
  if (ASKS.shares.test(question)) {
    if (account.holdings.length === 0) return text.noShares;
    const items = account.holdings.map((holding) => `${number(holding.quantity)} × ${holding.name}`);
    const list = items.length === 1 ? items[0] : `${items.slice(0, -1).join(', ')} ${text.and} ${items.at(-1)}`;
    return text.shares(list, money(account.holdingsCents));
  }
  return text.unknown;
}
