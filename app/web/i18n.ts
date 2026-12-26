import { createContext, useContext } from 'react';
import { createFormatter, type Language, LOCALES } from '../shared/format.ts';
import da from './locales/da.json';
import en from './locales/en.json';

export type { Language };
export type TextKey = keyof typeof en;

// The type makes a missing Danish text a compile error.
const TEXTS: Record<Language, Record<TextKey, string>> = { en, da };
const STORAGE_KEY = 'invest-now-language';

export function loadLanguage(): Language {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'da' ? 'da' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguage(language: Language): void {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Without storage the choice lasts until the page is reloaded.
  }
}

export function createTranslator(language: Language) {
  const date = new Intl.DateTimeFormat(LOCALES[language], { dateStyle: 'medium', timeStyle: 'short' });

  return {
    language,
    t: (key: TextKey, values: Record<string, string> = {}) =>
      TEXTS[language][key].replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match),
    errorText: (code: string) => {
      const key = `error.${code}`;
      return TEXTS[language][key in en ? (key as TextKey) : 'error.UNKNOWN'];
    },
    about: (symbol: string) => {
      const key = `about.${symbol}`;
      return key in en ? TEXTS[language][key as TextKey] : '';
    },
    ...createFormatter(language),
    date: (iso: string) => date.format(new Date(iso)),
  };
}

export type Translator = ReturnType<typeof createTranslator>;
export const TranslatorContext = createContext<Translator>(createTranslator('en'));
export const useTranslator = () => useContext(TranslatorContext);
