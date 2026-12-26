import type { DatabaseSync } from 'node:sqlite';
import { AppError } from '../errors.ts';
import { loadAccount } from './account.ts';
import { answerFromClaude } from './claude.ts';
import { answerFromRules } from './demo.ts';

// A name of its own, so that a key kept for other programs is never used, and paid for, by accident.
const apiKey = () => process.env.ASSISTANT_API_KEY?.trim() || undefined;

/** `demo` answers from fixed rules, for free. `claude` asks a real AI model. */
export const assistantMode = () => (apiKey() ? 'claude' : 'demo');

export async function askAssistant(db: DatabaseSync, userId: number, body: unknown) {
  const { question, language } = (body ?? {}) as Record<string, unknown>;
  if (language !== 'en' && language !== 'da') throw new AppError('INVALID_REQUEST');
  if (typeof question !== 'string') throw new AppError('INVALID_REQUEST');
  const text = question.trim();
  if (text.length < 1 || text.length > 500) throw new AppError('INVALID_QUESTION');

  const account = loadAccount(db, userId);
  const key = apiKey();
  const answer = key ? await answerFromClaude(text, language, account, key) : answerFromRules(text, language, account);
  return { answer, mode: key ? 'claude' : 'demo' };
}
