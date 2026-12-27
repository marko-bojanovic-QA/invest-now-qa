import { newEmail, PASSWORD } from '../Account.ts';
import { test } from '../fixtures.ts';

const WRONG_CREDENTIALS = 'Wrong email or password.';
const INVALID_PASSWORD = 'The password must have between 8 and 200 characters.';

test('Demo account signs in and shows its available cash', {
  annotation: { type: 'rule', description: 'ACC-9' },
}, async ({ loginPage, marketPage }) => {
  await loginPage.open();

  await loginPage.signInWithDemoAccount();

  await marketPage.assertHeading('Market');
  await marketPage.assertCash('$8,982.00');
});

test('New account is signed in at once with $10,000.00 and no shares', {
  annotation: { type: 'rule', description: 'ACC-1, ACC-4' },
}, async ({ loginPage, marketPage }) => {
  await loginPage.open();

  await loginPage.register(newEmail(), PASSWORD);

  await marketPage.assertHeading('Market');
  await marketPage.assertCash('$10,000.00');
  await marketPage.assertSharesValue('$0.00');
});

test('Password of 7 characters is rejected', {
  annotation: { type: 'rule', description: 'ACC-3' },
}, async ({ loginPage }) => {
  await loginPage.open();

  await loginPage.register(newEmail(), '1234567');

  await loginPage.assertErrorMessage(INVALID_PASSWORD);
  await loginPage.assertHeading('Create account');
});

test('After signing out, a reload does not sign the user back in', {
  annotation: { type: 'rule', description: 'ACC-6' },
}, async ({ account: _, loginPage, marketPage, page }) => {
  await marketPage.open();

  await test.step('Sign out', async () => {
    await marketPage.signOut();
    await loginPage.assertHeading('Sign in');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await loginPage.assertHeading('Sign in');
  });
});

// The next two get the same answer, so that nobody can find out who has an account.

test('Wrong password is rejected', {
  annotation: { type: 'rule', description: 'ACC-5' },
}, async ({ apiAccount, loginPage }) => {
  await loginPage.open();

  await loginPage.signIn(apiAccount.email, 'wrong-password');

  await loginPage.assertErrorMessage(WRONG_CREDENTIALS);
});

test('Unknown email gets the same message as a wrong password', {
  annotation: { type: 'rule', description: 'ACC-5' },
}, async ({ loginPage }) => {
  await loginPage.open();

  await loginPage.signIn(newEmail(), PASSWORD);

  await loginPage.assertErrorMessage(WRONG_CREDENTIALS);
});
