import type { Language } from '../shared/format.ts';

export type Side = 'BUY' | 'SELL';

export interface Stock {
  symbol: string;
  name: string;
  priceCents: number;
}

export interface Holding extends Stock {
  quantity: number;
  valueCents: number;
}

export interface Portfolio {
  email: string;
  cashCents: number;
  holdingsCents: number;
  totalCents: number;
  holdings: Holding[];
}

export interface Transaction {
  id: number;
  side: Side;
  symbol: string;
  quantity: number;
  priceCents: number;
  totalCents: number;
  createdAt: string;
}

export interface OrderRequest {
  clientOrderId: string;
  side: Side;
  symbol: string;
  quantity: number;
}

export class ApiError extends Error {
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

export const errorCode = (error: unknown) => (error instanceof ApiError ? error.code : 'UNKNOWN');

async function request<T>(path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('NETWORK');
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(data?.error ?? 'NETWORK');
  return data as T;
}

export const api = {
  register: (email: string, password: string) => request('/auth/register', { email, password }),
  login: (email: string, password: string) => request('/auth/login', { email, password }),
  logout: () => request('/auth/logout', {}),
  stocks: () => request<Stock[]>('/stocks'),
  portfolio: () => request<Portfolio>('/portfolio'),
  transactions: () => request<Transaction[]>('/transactions'),
  assistantMode: () => request<{ mode: 'demo' | 'claude' }>('/assistant'),
  ask: (question: string, language: Language) => request<{ answer: string }>('/assistant', { question, language }),
  placeOrder: (order: OrderRequest) => request<Transaction>('/orders', order),
};
