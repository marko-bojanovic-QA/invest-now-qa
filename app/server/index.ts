import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { createServer as createVite } from 'vite';
import { createApp } from './app.ts';
import { assistantMode } from './assistant/index.ts';
import { databasePath, openDatabase } from './db.ts';
import { ensureDemoAccount } from './demo-account.ts';

if (existsSync('.env')) process.loadEnvFile('.env');

const port = Number(process.env.PORT || 5173);
const url = `http://localhost:${port}`;

function openBrowser(): void {
  if (!process.argv.includes('--open')) return;
  const [command, ...args] =
    process.platform === 'darwin' ? ['open', url]
    : process.platform === 'win32' ? ['cmd', '/c', 'start', url]
    : ['xdg-open', url];
  // If no browser opens, the address is in the terminal.
  spawn(command, args, { stdio: 'ignore' }).on('error', () => {});
}

const isAlreadyRunning = await fetch(`${url}/api/health`)
  .then(async (response) => (await response.json()).app === 'invest-now')
  .catch(() => false);
if (isAlreadyRunning) {
  console.log(`\n  Invest Now is already running: ${url}\n`);
  openBrowser();
  process.exit(0);
}

const db = openDatabase(databasePath());
await ensureDemoAccount(db);

const app = createApp(db);
const server = createServer(app);
// Vite serves the pages and shows changes to the code at once.
const vite = await createVite({
  root: resolve(import.meta.dirname, '..'),
  server: { middlewareMode: true, hmr: { server } },
  appType: 'spa',
  logLevel: 'warn',
});
app.use(vite.middlewares);

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`\n  Another program uses port ${port}. Close it, or start on another port: PORT=5200 npm start\n`);
  } else {
    console.error(error);
  }
  process.exit(1);
});

// Only this computer can reach the server.
server.listen(port, 'localhost', () => {
  console.log(`
  Invest Now is running:  ${url}
  Assistant:              ${assistantMode() === 'claude' ? 'Claude (uses your API key)' : 'demo answers (free)'}
  Stop it with:           Ctrl + C
`);
  openBrowser();
});
