import { expect, test as base } from '@playwright/test';
import { Account } from './Account.ts';
import { AssistantPage } from './pages/AssistantPage.ts';
import { HistoryPage } from './pages/HistoryPage.ts';
import { LoginPage } from './pages/LoginPage.ts';
import { MarketPage } from './pages/MarketPage.ts';
import { PortfolioPage } from './pages/PortfolioPage.ts';
import { StockPage } from './pages/StockPage.ts';

interface Fixtures {
  /** A new account of this test alone, with $10,000.00. The page is signed in to it. */
  account: Account;
  /** The same without a browser. The page, if the test opens one, is signed out. */
  apiAccount: Account;
  /** A second user, for tests on what users can see of each other. */
  otherAccount: Account;
  loginPage: LoginPage;
  marketPage: MarketPage;
  stockPage: StockPage;
  portfolioPage: PortfolioPage;
  historyPage: HistoryPage;
  assistantPage: AssistantPage;
}

export const test = base.extend<Fixtures>({
  // page.request shares its cookies with the page, so the page is signed in too.
  account: async ({ page }, use) => {
    const account = new Account(page.request);
    await account.register();
    await use(account);
  },
  apiAccount: async ({ request }, use) => {
    const account = new Account(request);
    await account.register();
    await use(account);
  },
  otherAccount: async ({ playwright, baseURL }, use) => {
    const request = await playwright.request.newContext({ baseURL });
    const account = new Account(request);
    await account.register();
    await use(account);
    await request.dispose();
  },
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  marketPage: async ({ page }, use) => use(new MarketPage(page)),
  stockPage: async ({ page }, use) => use(new StockPage(page)),
  portfolioPage: async ({ page }, use) => use(new PortfolioPage(page)),
  historyPage: async ({ page }, use) => use(new HistoryPage(page)),
  assistantPage: async ({ page }, use) => use(new AssistantPage(page)),
});

export { expect };
