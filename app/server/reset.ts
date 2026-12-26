import { databasePath, openDatabase } from './db.ts';
import { ensureDemoAccount } from './demo-account.ts';

// Works while the app is running too: it empties the tables and leaves the file in place.
const db = openDatabase(databasePath());
db.exec('DELETE FROM users');
await ensureDemoAccount(db);
db.close();
console.log('Done. All accounts were deleted and the demo account is as new.');
