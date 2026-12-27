import { test } from '../fixtures.ts';

test('Danish changes texts and amounts, and is remembered after a reload', {
  annotation: { type: 'rule', description: 'LNG-2, LNG-3' },
}, async ({ account: _, marketPage, page }) => {
  await marketPage.open();
  await marketPage.assertHeading('Market');

  await test.step('Switch to Danish', async () => {
    await marketPage.switchLanguage('Dansk');
    await marketPage.assertHeading('Marked');
    await marketPage.assertCash('10.000,00 $');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await marketPage.assertHeading('Marked');
  });
});
