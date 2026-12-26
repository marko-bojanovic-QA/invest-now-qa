# Playwright test style

Tests are in TypeScript with `@playwright/test`. Names, comments and commit messages are in English.

## Before writing

1. Read the project's rules or requirements (in Invest Now: `docs/RULES.md`) and choose the rule to test.
2. Look at the existing page objects and fixtures. Extend them before adding new ones.
3. Take labels and texts from the running app or its source. Never guess a locator.
4. If the app does not do what the rule says, do not bend the test to pass. Report it as a finding.

## Page objects

- One class for each page, in `tests/pages/`, named `<Name>Page`.
- Every page class extends `BasePage`.
- Locators are `readonly` fields set in the constructor. A locator that needs a value is a method, such as `stock(name)`.
- Methods are named after what the user does: `signIn`, `reviewOrder`, `filterByType`.
- No assertions in page objects. They stay in the test, where the reader looks for them.

## BasePage

- It holds what several pages share: heading, menu, messages, account summary, sign out, language.
- When the same method or locator is needed in a second page object, move it to `BasePage`.
- What only one page has stays in that page.

## Semantic locators

Use the first one that fits:

1. `getByRole` with a name
2. `getByLabel` for form fields
3. `getByText` for text without a role
4. `getByTestId` only for a bare value that has no role and name, such as an amount

- No CSS classes, no XPath, no `nth()` to get past two matches. Narrow the search to a region, dialog or row instead.
- If an element has no accessible name, that is a finding about the app. Report it.

## Tests

- One behaviour in each test. The title starts with the rule: `TRD-2: all the cash can be spent`.
- Three parts, with an empty line between them: prepare, act, check.
- Each test runs alone and in any order. It makes its own account with the `account` fixture.
- Prepare data through the API, before the page is opened. Click only through what the test is about.
- Never change the shared demo account. Other tests rely on its amounts.
- Use assertions that wait: `await expect(locator).toHaveText(...)`. No `waitForTimeout`.
- Write expected amounts as plain values, such as `'$9,500.00'`. Do not calculate them with the app's own logic.
- Test the edges: the last allowed value and the first one that is not.
- Same test with several values: a `for` loop over the values, with the value in the title.

## Before it is done

1. Run the new test, then all tests: `npm test`.
2. Change the expected value for a moment and see the test fail. A test that cannot fail checks nothing.
3. Run `npm run typecheck`.
4. Tell Marko in short what each new test checks and what is not covered. He must be able to explain every line.

## Example

```ts
test('TRD-3: more shares than owned cannot be sold', async ({ account, stockPage }) => {
  await account.buy('NLYS', 3);
  await stockPage.open('NLYS');
  await stockPage.sellTab.click();

  await stockPage.reviewOrder(4);

  await expect(stockPage.errorMessage).toHaveText("You don't own that many shares.");
  await expect(stockPage.owned).toHaveText('3');
});
```
