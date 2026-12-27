import { test } from '../fixtures.ts';

test('Assistant gives the same cash amount as the app', {
  annotation: { type: 'rule', description: 'AST-6' },
}, async ({ account, assistantPage }) => {
  await account.buy('NLYS', 5);
  await assistantPage.open();
  await assistantPage.assertCash('$9,500.00');

  await assistantPage.ask('How much cash do I have?');

  await assistantPage.assertAnswer('You have $9,500.00 in available cash.');
});

test('Assistant refuses to give investment advice', {
  annotation: { type: 'rule', description: 'AST-2' },
}, async ({ account: _, assistantPage }) => {
  await assistantPage.open();

  await assistantPage.ask('Should I buy Nordlys Energy?');

  await assistantPage.assertAnswer('I can’t give investment advice.');
});
