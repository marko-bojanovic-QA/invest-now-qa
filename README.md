# Invest Now: test automation for a demo investment app

[![Tests](https://github.com/marko-bojanovic-QA/invest-now-qa/actions/workflows/tests.yml/badge.svg)](https://github.com/marko-bojanovic-QA/invest-now-qa/actions/workflows/tests.yml)

A Playwright and TypeScript test suite for a small app in which people practise buying and selling shares with virtual money. It covers the pages, the API and the database, and runs in GitHub Actions on every push.

![The Market page of Invest Now](docs/market.png)

> Demo project. No real money, no real stocks, no investment advice.

## How it is tested

The app is about money, so the tests start from what could cost a user money or trust:

| Risk | How it is checked | Rules |
| --- | --- | --- |
| A purchase is charged twice | Double click, a lost connection, and the same order sent twice at once | TRD-6, TRD-11 |
| More is spent than there is | The exact limit, one step over it, and four orders at the same time | TRD-2 |
| Cash, shares and history disagree | SQL checks that work out every account again from its transactions | TRD-4, TRD-5 |
| Someone sees another person's account | API calls without a session, with an old session, and as another user | ACC-6 to ACC-8 |
| The assistant gives advice or a wrong amount | Its answers are compared with the account | AST-2, AST-6 |

Each test names the rule it checks in its annotation, which the report shows. All rules are in [docs/RULES.md](docs/RULES.md).

| Folder | What it holds |
| --- | --- |
| [`tests/ui`](tests/ui) | Tests of the pages |
| [`tests/api`](tests/api) | Tests of what the pages cannot show or send |
| [`tests/db`](tests/db) | SQL checks of what was stored |
| [`tests/pages`](tests/pages) | One page object for each page. What they share is in `BasePage` |
| [`docs/TEST_STYLE.md`](docs/TEST_STYLE.md) | The rules for writing tests: semantic locators, page objects, independent tests |
| [`docs/FINDINGS.md`](docs/FINDINGS.md) | What testing found, and what was done about it |
| [`app`](app) | The app itself: `web` is the pages, `server` the API, `shared` what both use |

To see whether the tests are worth anything, the app was broken on purpose in 13 ways, such as a total that is one cent off or a filter that does nothing. The tests noticed 12. The one they missed led to a new test, which catches it now.

**Not covered yet:** the CSV file in Danish, most rules of the assistant, its real AI mode, browsers other than Chromium, speed and accessibility.

## The use of AI

The app and the tests were written with the help of AI (Claude). The tests follow the rules in [docs/TEST_STYLE.md](docs/TEST_STYLE.md).

## Run it

You need [Node.js](https://nodejs.org) 20 or newer. The project brings its own Node 22 and leaves yours as it is.

```bash
npm run setup                     # only the first time
npx playwright install chromium   # only the first time
npm test
```

`npm test` starts its own copy of the app at port 5200 with its own database, `data/test.db`, and makes the demo account as new. An app that is already open keeps running.

To use the app yourself, run `npm start`. On a Mac you can also double-click `Start Invest Now.command`. The browser opens at http://localhost:5173. Stop the app with `Ctrl + C`.

| Command | What it does |
| --- | --- |
| `npm test` | Runs all tests |
| `npm run test:ui` | Runs them in Playwright's own window, step by step |
| `npm run test:report` | Opens the report of the last run |
| `npm run typecheck` | Checks the types |
| `npm start` | Starts the app and opens the browser |
| `npm run dev` | Starts the app without a browser, and restarts it when the server code changes |
| `npm run reset` | Deletes **all** accounts and makes the demo account as new |

The demo account is `demo@investnow.test` with the password `demo1234`. The database is one file, `data/invest-now.db`.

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
