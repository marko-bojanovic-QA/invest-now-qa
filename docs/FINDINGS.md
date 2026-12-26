# Findings

What testing found in Invest Now, and what was done about it.

## 1. Users could not tell what they were buying

- **Found by:** manual testing
- **What happened:** Market listed "Flauta Audio", "Havn Shipping" and three more names with a price, and nothing else. It did not say that these are companies, or that the user buys shares in them.
- **Why it matters:** a user who does not understand the product cannot use it, however well the buttons work.
- **Fix:** an introduction on the page, a line on what each company does, and "per share" next to every price. This became rule MKT-3.

## 2. A purchase was confirmed next to the old balance

- **Found by:** an automated check that read the cash right after the message
- **What happened:** "Purchase complete" appeared a moment before the new balance. For that moment the page said that $500 was spent and still showed the old cash.
- **Why it matters:** in an app about money, two amounts that disagree make people doubt both.
- **Fix:** the page loads the new balance first, and only then shows the message.

## 3. The description of the companies was missing on phones

- **Found by:** checking the fix of finding 1 at the width of a phone
- **What happened:** the small layout hid the new texts, so the first finding was fixed on a computer only.
- **Fix:** the texts are shown at every width.

## 4. A test promised more than it checked

- **Found by:** breaking the app on purpose, to see which tests notice
- **What happened:** with signing out broken on the server, all tests still passed. The test "signing out ends the session" only saw that the browser had forgotten its cookie. A copy of that cookie would have kept working.
- **Fix:** an API test that signs out and then sends the old cookie again (ACC-6). The first test got a more modest name.
