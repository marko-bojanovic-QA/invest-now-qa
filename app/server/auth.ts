import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { promisify } from 'node:util';
import { STARTING_CASH_CENTS } from './db.ts';
import { AppError } from './errors.ts';

export const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

const scryptAsync = promisify(scrypt) as (password: string, salt: Buffer, length: number) => Promise<Buffer>;
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

async function isPasswordCorrect(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(':');
  const actual = await scryptAsync(password, Buffer.from(salt, 'hex'), 64);
  return timingSafeEqual(actual, Buffer.from(hash, 'hex'));
}

function readCredentials(body: unknown): { email: string; password: string } {
  const { email, password } = (body ?? {}) as Record<string, unknown>;
  if (typeof email !== 'string' || typeof password !== 'string') throw new AppError('INVALID_REQUEST');
  return { email: email.trim().toLowerCase(), password };
}

function startSession(db: DatabaseSync, userId: number): string {
  const token = randomBytes(32).toString('hex');
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
  // Only a hash is stored, so a leaked database does not leak sessions.
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
    sha256(token),
    userId,
    Date.now() + SESSION_MS,
  );
  return token;
}

export async function createUser(db: DatabaseSync, body: unknown): Promise<number> {
  const { email, password } = readCredentials(body);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AppError('INVALID_EMAIL');
  if (password.length < 8 || password.length > 200) throw new AppError('INVALID_PASSWORD');

  const passwordHash = await hashPassword(password);
  const result = db
    .prepare(
      `INSERT INTO users (email, password_hash, cash_cents, created_at) VALUES (?, ?, ?, ?)
       ON CONFLICT (email) DO NOTHING`,
    )
    .run(email, passwordHash, STARTING_CASH_CENTS, new Date().toISOString());
  if (result.changes === 0) throw new AppError('EMAIL_TAKEN');
  return Number(result.lastInsertRowid);
}

export async function register(db: DatabaseSync, body: unknown): Promise<string> {
  return startSession(db, await createUser(db, body));
}

export async function login(db: DatabaseSync, body: unknown): Promise<string> {
  const { email, password } = readCredentials(body);
  if (password.length > 200) throw new AppError('INVALID_CREDENTIALS');
  const user = db.prepare('SELECT id, password_hash FROM users WHERE email = ?').get(email) as
    | { id: number; password_hash: string }
    | undefined;
  if (!user || !(await isPasswordCorrect(password, user.password_hash))) {
    throw new AppError('INVALID_CREDENTIALS');
  }
  return startSession(db, user.id);
}

export function logout(db: DatabaseSync, token: string | undefined): void {
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token));
}

export function requireUserId(db: DatabaseSync, token: string | undefined): number {
  const session = token
    ? (db
        .prepare('SELECT user_id FROM sessions WHERE token_hash = ? AND expires_at > ?')
        .get(sha256(token), Date.now()) as { user_id: number } | undefined)
    : undefined;
  if (!session) throw new AppError('UNAUTHENTICATED');
  return session.user_id;
}
