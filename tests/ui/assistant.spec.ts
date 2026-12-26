import { expect, test } from '../fixtures.ts';

test('AST-6: assistant gives the same cash amount as the app', async ({ account, assistantPage }) => {
  await account.buy('NLYS', 5);
  await assistantPage.open();
  await expect(assistantPage.cash).toHaveText('$9,500.00');

  await assistantPage.ask('How much cash do I have?');

  await expect(assistantPage.answers).toHaveText('You have $9,500.00 in available cash.');
});

test('AST-2: assistant refuses to give investment advice', async ({ account: _, assistantPage }) => {
  await assistantPage.open();

  await assistantPage.ask('Should I buy Nordlys Energy?');

  await expect(assistantPage.answers).toContainText('I can’t give investment advice.');
});
