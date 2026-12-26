import { expect, test } from '@playwright/test';

test('demo account signs in and shows its available cash', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Try the demo account' }).click();

  await expect(page.getByRole('heading', { name: 'Market' })).toBeVisible();
  await expect(page.getByTestId('cash')).toHaveText('$8,982.00');
});
