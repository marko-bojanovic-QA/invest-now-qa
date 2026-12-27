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
- Checks of a page are `assert` methods of its page object: `assertCash('$9,500.00')`, `assertOwned('5')`. The test then reads like a list of steps.
- The expected value always comes from the test, so that it is visible there. An `assert` method never works it out by itself.
- A check that only one test needs, such as the lines of a CSV file, may stay in the test as `expect`.

## BasePage

- It holds what several pages share: heading, menu, messages, account summary, sign out, language, and the `assert` methods for them.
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

- One behaviour in each test. The title says it in plain words: `All the cash can be spent`.
- The rule is in the annotation: `annotation: { type: 'rule', description: 'TRD-2' }`. The report shows it.
- Test data and messages that repeat are constants at the top of the file.
- Short tests have three parts, with an empty line between them: prepare, act, check.
- A test with several stages uses `test.step` for each, named after what the user does.
- Each test runs alone and in any order. It makes its own account with the `account` fixture, so there is nothing to put back afterwards.
- No test builds on what another one saved. Change, check and change back belong in one test.
- No `console.log`. The steps are in the report.
- Prepare data through the API, before the page is opened. Click only through what the test is about.
- Never change the shared demo account. Other tests rely on its amounts.
- Use assertions that wait: `await expect(locator).toHaveText(...)`, also inside `assert` methods. No `waitForTimeout`.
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
const STOCK = { symbol: 'NLYS', name: 'Nordlys Energy' };
const NOT_ENOUGH_SHARES = "You don't own that many shares.";

test('More shares than owned cannot be sold', {
  annotation: { type: 'rule', description: 'TRD-3' },
}, async ({ account, stockPage }) => {
  await account.buy(STOCK.symbol, 3);
  await stockPage.open(STOCK.symbol);
  await stockPage.openSellTab();

  await stockPage.reviewOrder(4);

  await stockPage.assertErrorMessage(NOT_ENOUGH_SHARES);
  await stockPage.assertOwned('3');
});
```
