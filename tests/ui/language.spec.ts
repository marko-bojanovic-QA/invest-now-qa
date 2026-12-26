import { expect, test } from '../fixtures.ts';

test('LNG-2, LNG-3: Danish changes texts and amounts, and is remembered after a reload', async ({
  account: _,
  marketPage,
  page,
}) => {
  await marketPage.open();
  await expect(marketPage.heading).toHaveText('Market');

  await marketPage.switchLanguage('Dansk');
  await expect(marketPage.heading).toHaveText('Marked');
  await expect(marketPage.cash).toHaveText('10.000,00 $');

  await page.reload();
  await expect(marketPage.heading).toHaveText('Marked');
});
