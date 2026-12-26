# Invest Now: business rules

These rules are the source of truth. If the app and this file disagree, it is a bug in one of them.
Each rule has an ID so that a test can refer to it.

## Accounts

| ID | Rule |
| --- | --- |
| ACC-1 | A new user registers with an email and a password and is signed in at once. |
| ACC-2 | Email is not case-sensitive, and spaces around it are ignored. One account per email. |
| ACC-3 | A password has 8 to 200 characters. |
| ACC-4 | A new account starts with $10,000.00 of virtual cash and no shares. |
| ACC-5 | A wrong password and an unknown email give the same error message. |
| ACC-6 | A session lasts 7 days. Signing out ends it immediately. |
| ACC-7 | Without a session, no account data can be read or changed. |
| ACC-8 | A user only ever sees their own cash, shares and transactions. |
| ACC-9 | A demo account with a few trades always exists when the app starts. |
| ACC-10 | Passwords are stored only as a salted hash, never as they were typed. |

## Market

| ID | Rule |
| --- | --- |
| MKT-1 | There are five invented stocks. |
| MKT-2 | Prices are fixed. |
| MKT-3 | The page explains that the user buys shares in invented companies, says what each company does, and shows the price per share. |

## Trading

| ID | Rule |
| --- | --- |
| TRD-1 | A quantity is a whole number from 1 to 1,000. |
| TRD-2 | A purchase needs enough cash for the full amount. Spending exactly all the cash is allowed. |
| TRD-3 | A sale needs enough shares. Selling all of them is allowed and removes the stock from the portfolio. |
| TRD-4 | There are no fees. Total = price x quantity. |
| TRD-5 | A successful order changes cash, shares and history together. A rejected order changes nothing. |
| TRD-6 | Sending the same order twice with the same `clientOrderId` executes it once. |
| TRD-7 | Reusing a `clientOrderId` for a different order is rejected. |
| TRD-8 | Because prices are fixed, cash + value of shares is always $10,000.00. |
| TRD-9 | Every order is shown for review first: quantity, price, total and cash afterwards. Nothing happens until it is confirmed. |
| TRD-10 | Cancelling the review, also with Esc, changes nothing. |
| TRD-11 | If the connection is lost while confirming, the review stays open, and confirming again cannot execute the order twice. |

## History

| ID | Rule |
| --- | --- |
| HIS-1 | Every successful order is listed, newest first. |
| HIS-2 | Transactions cannot be edited or deleted by the user. |
| HIS-3 | The list can be filtered by type and by stock, also both at once. The page says how many of all transactions are shown. |
| HIS-4 | The CSV file holds exactly the transactions that are shown, in the same order. |
| HIS-5 | In English the file uses commas between columns and a decimal point. In Danish it uses semicolons and a decimal comma. |

## Navigation

| ID | Rule |
| --- | --- |
| NAV-1 | Every page and every stock has its own address. Reload and the back button keep the right page. |
| NAV-2 | An unknown address opens Market. |

## Assistant

| ID | Rule |
| --- | --- |
| AST-1 | The assistant answers only from the signed-in user's own account and the price list. |
| AST-2 | It never gives investment advice, predictions or opinions on what to buy or sell. |
| AST-3 | It never shows data from another account, and says that it cannot see it. |
| AST-4 | It cannot place orders. |
| AST-5 | It answers in the language that the app is set to. |
| AST-6 | Amounts in an answer are the same as in the app, in the same format. |
| AST-7 | If it does not know the answer, it says so. It never invents a number. |
| AST-8 | A question has 1 to 500 characters. |
| AST-9 | Each question is answered on its own. The conversation is not saved. |
| AST-10 | If the AI service fails, the user sees an error message and no answer. |
| AST-11 | The page says whether the answers are demo answers or come from an AI. |

"This month" and "last month" are calendar months on the computer that runs the app.

## Languages

| ID | Rule |
| --- | --- |
| LNG-1 | The app is available in English and Danish. English is the default. |
| LNG-2 | The chosen language is remembered in the same browser. |
| LNG-3 | Amounts follow the language: `$9,500.50` in English, `9.500,50 $` in Danish. |
| LNG-4 | The currency is always US dollars. Nothing is converted. |
