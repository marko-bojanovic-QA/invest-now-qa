import { newEmail, PASSWORD } from '../Account.ts';
import { expect, test } from '../fixtures.ts';

test('ACC-9: demo account signs in and shows its available cash', async ({ loginPage, marketPage }) => {
  await loginPage.open();

  await loginPage.signInWithDemoAccount();

  await expect(marketPage.heading).toHaveText('Market');
  await expect(marketPage.cash).toHaveText('$8,982.00');
});

test('ACC-1, ACC-4: new account is signed in at once with $10,000.00 and no shares', async ({ loginPage, marketPage }) => {
  await loginPage.open();

  await loginPage.register(newEmail(), PASSWORD);

  await expect(marketPage.heading).toHaveText('Market');
  await expect(marketPage.cash).toHaveText('$10,000.00');
  await expect(marketPage.sharesValue).toHaveText('$0.00');
});

test('ACC-3: password of 7 characters is rejected', async ({ loginPage }) => {
  await loginPage.open();

  await loginPage.register(newEmail(), '1234567');

  await expect(loginPage.errorMessage).toHaveText('The password must have between 8 and 200 characters.');
  await expect(loginPage.heading).toHaveText('Create account');
});

test('ACC-6: after signing out, a reload does not sign the user back in', async ({ account: _, loginPage, marketPage, page }) => {
  await marketPage.open();

  await marketPage.signOut();
  await expect(loginPage.heading).toHaveText('Sign in');

  await page.reload();
  await expect(loginPage.heading).toHaveText('Sign in');
});

// The same answer for both, so that nobody can find out who has an account.
test('ACC-5: wrong password is rejected', async ({ apiAccount, loginPage }) => {
  await loginPage.open();

  await loginPage.signIn(apiAccount.email, 'wrong-password');

  await expect(loginPage.errorMessage).toHaveText('Wrong email or password.');
});

test('ACC-5: unknown email gets the same message as a wrong password', async ({ loginPage }) => {
  await loginPage.open();

  await loginPage.signIn(newEmail(), PASSWORD);

  await expect(loginPage.errorMessage).toHaveText('Wrong email or password.');
});
