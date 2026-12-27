import { expect, test } from '../fixtures.ts';

const NORDLYS = 'Nordlys Energy';
const HAVN = 'Havn Shipping';
const CSV_HEADER = 'Date,Type,Stock,Symbol,Quantity,Price (USD),Total (USD)';

test.beforeEach(async ({ account, historyPage }) => {
  await account.buy('NLYS', 5);
  await account.buy('HAVN', 2);
  await account.sell('NLYS', 1);
  await historyPage.open();
});

test('Transactions are listed newest first', {
  annotation: { type: 'rule', description: 'HIS-1' },
}, async ({ historyPage }) => {
  await historyPage.assertTransactions([
    { type: 'Sale', stock: NORDLYS },
    { type: 'Purchase', stock: HAVN },
    { type: 'Purchase', stock: NORDLYS },
  ]);
});

test('Type and stock filters work together', {
  annotation: { type: 'rule', description: 'HIS-3' },
}, async ({ historyPage }) => {
  await test.step('Filter by type', async () => {
    await historyPage.filterByType('Purchase');
    await historyPage.assertShown(2, 3);
  });

  await test.step('Filter by stock as well', async () => {
    await historyPage.filterByStock(NORDLYS);
    await historyPage.assertShown(1, 3);
    await historyPage.assertTransactions([{ type: 'Purchase', stock: NORDLYS }]);
  });
});

test('CSV file holds the filtered transactions, with a decimal point', {
  annotation: { type: 'rule', description: 'HIS-4, HIS-5' },
}, async ({ historyPage }) => {
  await historyPage.filterByStock(NORDLYS);

  const [header, ...transactions] = await historyPage.exportLines();

  expect(header).toContain(CSV_HEADER);
  expect(transactions).toEqual([
    expect.stringMatching(/,Sale,Nordlys Energy,NLYS,1,100\.00,100\.00$/),
    expect.stringMatching(/,Purchase,Nordlys Energy,NLYS,5,100\.00,500\.00$/),
  ]);
});
