import type { DatabaseSync } from 'node:sqlite';
import express, { type NextFunction, type Request, type Response } from 'express';
import { askAssistant, assistantMode } from './assistant/index.ts';
import { login, logout, register, requireUserId, SESSION_MS } from './auth.ts';
import { AppError } from './errors.ts';
import { getPortfolio, listStocks, listTransactions, placeOrder } from './trading.ts';

const COOKIE = 'invest_now_session';

function sessionToken(req: Request): string | undefined {
  const pairs = (req.headers.cookie ?? '').split(';').map((pair) => pair.trim().split('='));
  return pairs.find(([name]) => name === COOKIE)?.[1];
}

export function createApp(db: DatabaseSync) {
  const app = express();
  const cookie = { httpOnly: true, sameSite: 'lax', path: '/' } as const;
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', app: 'invest-now' });
  });

  app.post('/api/auth/register', async (req, res) => {
    const token = await register(db, req.body);
    res.cookie(COOKIE, token, { ...cookie, maxAge: SESSION_MS }).status(201).json({ ok: true });
  });

  app.post('/api/auth/login', async (req, res) => {
    const token = await login(db, req.body);
    res.cookie(COOKIE, token, { ...cookie, maxAge: SESSION_MS }).json({ ok: true });
  });

  app.post('/api/auth/logout', (req, res) => {
    logout(db, sessionToken(req));
    res.clearCookie(COOKIE, cookie).status(204).end();
  });

  app.get('/api/stocks', (req, res) => {
    requireUserId(db, sessionToken(req));
    res.json(listStocks(db));
  });

  app.get('/api/portfolio', (req, res) => {
    res.json(getPortfolio(db, requireUserId(db, sessionToken(req))));
  });

  app.get('/api/transactions', (req, res) => {
    res.json(listTransactions(db, requireUserId(db, sessionToken(req))));
  });

  app.post('/api/orders', (req, res) => {
    const { created, transaction } = placeOrder(db, requireUserId(db, sessionToken(req)), req.body);
    res.status(created ? 201 : 200).json(transaction);
  });

  app.get('/api/assistant', (req, res) => {
    requireUserId(db, sessionToken(req));
    res.json({ mode: assistantMode() });
  });

  app.post('/api/assistant', async (req, res) => {
    res.json(await askAssistant(db, requireUserId(db, sessionToken(req)), req.body));
  });

  app.use('/api', () => {
    throw new AppError('NOT_FOUND');
  });

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof AppError) {
      res.status(error.status).json({ error: error.code });
      return;
    }
    const status = (error as { status?: number }).status;
    if (status && status >= 400 && status < 500) {
      res.status(status).json({ error: 'INVALID_REQUEST' });
      return;
    }
    console.error(error);
    res.status(500).json({ error: 'INTERNAL' });
  });

  return app;
}
