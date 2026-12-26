import { readFile } from 'node:fs/promises';
import { expect, test } from '../fixtures.ts';

test.beforeEach(async ({ account, historyPage }) => {
  await account.buy('NLYS', 5);
  await account.buy('HAVN', 2);
  await account.sell('NLYS', 1);
  await historyPage.open();
});

test('HIS-1: transactions are listed newest first', async ({ historyPage }) => {
  await expect(historyPage.transactions).toHaveText([/Sale.*Nordlys/, /Purchase.*Havn/, /Purchase.*Nordlys/]);
});

test('HIS-3: type and stock filters work together', async ({ historyPage }) => {
  await historyPage.filterByType('Purchase');
  await expect(historyPage.statusMessage).toHaveText('Showing 2 of 3 transactions');

  await historyPage.filterByStock('Nordlys Energy');

  await expect(historyPage.statusMessage).toHaveText('Showing 1 of 3 transactions');
  await expect(historyPage.transactions).toHaveText([/Purchase.*Nordlys/]);
});

test('HIS-4, HIS-5: CSV file holds the filtered transactions, with a decimal point', async ({ historyPage, page }) => {
  await historyPage.filterByStock('Nordlys Energy');

  const [download] = await Promise.all([page.waitForEvent('download'), historyPage.exportButton.click()]);

  const lines = (await readFile(await download.path(), 'utf8')).split('\r\n');
  expect(lines).toHaveLength(3);
  expect(lines[0]).toContain('Date,Type,Stock,Symbol,Quantity,Price (USD),Total (USD)');
  expect(lines[1]).toMatch(/,Sale,Nordlys Energy,NLYS,1,100\.00,100\.00$/);
  expect(lines[2]).toMatch(/,Purchase,Nordlys Energy,NLYS,5,100\.00,500\.00$/);
});
