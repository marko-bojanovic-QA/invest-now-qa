# Invest Now

A paper-trading demo app, built to showcase QA automation.

> Demo project. No real money, no real stocks, no investment advice.

The application code was written with the help of AI. The focus of this repository is the testing.

## What the app does

- Register and sign in. Every new account gets $10,000 of virtual money.
- Buy and sell five invented stocks at fixed prices, with a review before every order.
- See the portfolio, filter the transaction history and export it as a CSV file.
- Ask an assistant about your own account.
- Use it in English or Danish.

The exact behaviour is in [docs/RULES.md](docs/RULES.md).

## Run it

You need [Node.js](https://nodejs.org) 20 or newer. The project brings its own Node 22 and leaves yours as it is.

**On a Mac:** double-click `Start Invest Now.command`.

**In a terminal:**

```bash
npm run setup   # only the first time
npm start
```

The browser opens at http://localhost:5173. Stop the app with `Ctrl + C`.

| Command | What it does |
| --- | --- |
| `npm start` | Starts the app and opens the browser |
| `npm run dev` | Starts the app without a browser, and restarts it when the server code changes |
| `npm run reset` | Deletes **all** accounts and makes the demo account as new |
| `npm test` | Runs the Playwright tests |
| `npm run test:ui` | Runs them in Playwright's own window, step by step |
| `npm run test:report` | Opens the report of the last run |
| `npm run typecheck` | Checks the types |

The demo account is `demo@investnow.test` with the password `demo1234`. The database is one file, `data/invest-now.db`.

## The tests

They need a browser, which is installed once:

```bash
npx playwright install chromium
```

`npm test` starts its own copy of the app at port 5200 with its own database, `data/test.db`, and makes the demo account as new. The app you use yourself can keep running.

## The assistant

It works in two ways, and the page says which one is on:

- **Demo answers** (default): fixed rules, free, no AI. The same question on the same account always gets the same answer.
- **Claude**: a real AI model. Copy `.env.example` to `.env`, add an [Anthropic API key](https://platform.claude.com) as `ASSISTANT_API_KEY` and restart. It costs a little for each question. The question and the account data, without the email address, are sent to Anthropic.

## API

All bodies are JSON. Amounts are whole cents, so `10000` is $100.00.
Everything except `health`, `register` and `login` needs the session cookie that signing in sets.

| Method | Path | Body |
| --- | --- | --- |
| GET | `/api/health` | |
| POST | `/api/auth/register` | `email`, `password` |
| POST | `/api/auth/login` | `email`, `password` |
| POST | `/api/auth/logout` | |
| GET | `/api/stocks` | |
| GET | `/api/portfolio` | |
| GET | `/api/transactions` | |
| GET | `/api/assistant` | |
| POST | `/api/assistant` | `question`, `language` (`en` or `da`) |
| POST | `/api/orders` | `clientOrderId`, `side` (`BUY` or `SELL`), `symbol`, `quantity` |

An error answers with a code, for example `{ "error": "INSUFFICIENT_FUNDS" }`.

## Built with

React, TypeScript and Vite in the browser. Node.js and Express on the server. SQLite as the database. Claude for the AI answers. The typeface is Schibsted Grotesk (SIL Open Font License).

## Known limits

This app is meant to run on your own computer. It has no limit on sign-in attempts and no HTTPS, so do not put it online as it is.
