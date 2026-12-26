import { useSyncExternalStore } from 'react';
import type { Side } from './api.ts';

export const PAGES = ['market', 'portfolio', 'history', 'assistant'] as const;
export type Page = (typeof PAGES)[number];
export type Route = { page: Page } | { page: 'stock'; symbol: string; side: Side };

export const pageLink = (page: Page) => `#/${page}`;
export const stockLink = (symbol: string, side: Side = 'BUY') => `#/stocks/${symbol}${side === 'SELL' ? '/sell' : ''}`;

export function parseRoute(hash: string): Route {
  const [first, symbol, side] = hash.replace(/^#\/?/, '').split('/');
  if (first === 'stocks' && symbol) return { page: 'stock', symbol, side: side === 'sell' ? 'SELL' : 'BUY' };
  return { page: PAGES.find((page) => page === first) ?? 'market' };
}

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};

/** The address after # says which page is open, so reload, bookmarks and the back button work. */
export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash);
