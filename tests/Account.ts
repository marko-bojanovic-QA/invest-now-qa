import { randomUUID } from 'node:crypto';
import { type APIRequestContext, type APIResponse, expect } from '@playwright/test';

export const PASSWORD = 'test-password';
export const newEmail = () => `user-${randomUUID()}@investnow.test`;

interface Order {
  side: 'BUY' | 'SELL';
  symbol: string;
  quantity: unknown;
  clientOrderId?: string;
}

/** One user of the app, working through the API. Faster than clicking, and it keeps a test about one thing. */
export class Account {
  readonly email = newEmail();
  private readonly request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  async register(): Promise<void> {
    const response = await this.request.post('/api/auth/register', { data: { email: this.email, password: PASSWORD } });
    expect(response.status(), 'registering a test account').toBe(201);
  }

  /** Sends an order and returns the answer as it is, so that a test can check a rejection too. */
  async placeOrder({ clientOrderId = randomUUID(), ...order }: Order): Promise<APIResponse> {
    return this.request.post('/api/orders', { data: { clientOrderId, ...order } });
  }

  async buy(symbol: string, quantity: number): Promise<void> {
    const response = await this.placeOrder({ side: 'BUY', symbol, quantity });
    expect(response.status(), `buying ${quantity} ${symbol}`).toBe(201);
  }

  async sell(symbol: string, quantity: number): Promise<void> {
    const response = await this.placeOrder({ side: 'SELL', symbol, quantity });
    expect(response.status(), `selling ${quantity} ${symbol}`).toBe(201);
  }

  /** Amounts are in cents: 1000000 is $10,000.00. */
  async portfolio(): Promise<{ cashCents: number; totalCents: number; holdings: { symbol: string; quantity: number }[] }> {
    return (await this.request.get('/api/portfolio')).json();
  }

  async transactions(): Promise<{ side: string; symbol: string; quantity: number }[]> {
    return (await this.request.get('/api/transactions')).json();
  }

  async assertCash(cents: number): Promise<void> {
    expect((await this.portfolio()).cashCents, 'cash in cents').toBe(cents);
  }

  async assertTransactionCount(count: number): Promise<void> {
    expect(await this.transactions(), 'transactions').toHaveLength(count);
  }
}
