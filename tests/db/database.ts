import { DB_PATH } from '../environment.ts';

/** Runs one query on the database of the tests. It is opened for reading only, so a test cannot change it. */
export async function query(sql: string, ...values: (string | number)[]): Promise<Record<string, unknown>[]> {
  // Loaded here, because Node.js 20 does not have it and would fail on every test in the file at once.
  const { DatabaseSync } = await import('node:sqlite').catch(() => {
    throw new Error('The database tests need Node.js 22. Run them with "npm test".');
  });
  const db = new DatabaseSync(DB_PATH, { readOnly: true });
  try {
    return db.prepare(sql).all(...values).map((row) => ({ ...row }));
  } finally {
    db.close();
  }
}
