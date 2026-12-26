export type Language = 'en' | 'da';

export const LOCALES: Record<Language, string> = { en: 'en-US', da: 'da-DK' };

/** Used by the pages and by the assistant, so that both write an amount the same way. */
export function createFormatter(language: Language) {
  const locale = LOCALES[language];
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' });
  const number = new Intl.NumberFormat(locale);
  return {
    money: (cents: number) => money.format(cents / 100),
    number: (value: number) => number.format(value),
  };
}
