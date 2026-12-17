# Automation Exercise – Cypress tests

End-to-end and API tests for [automationexercise.com](https://automationexercise.com), written in JavaScript with Cypress and the Page Object Model.

There are 28 test cases, listed in [Test_Cases.xlsx](Test_Cases.xlsx). Each test title starts with its case ID, for example `REG-01`. REG-07 and AUTH-07 each run twice, once per missing field, so Cypress reports 30 tests.

## Setup

You need Node.js 20, 22 or 24 and an internet connection.

```
npm install
npx cypress install
```

The second command downloads the Cypress app if `npm install` didn't.

## Running the tests

| Command | What it does |
|---|---|
| `npm run cy:open` | Opens Cypress so you can pick a test file and watch it run |
| `npm run cy:run` | Runs everything in the terminal, in about 4 minutes |
| `npx cypress run --spec cypress/e2e/cart.cy.js` | Runs one file |

## Project structure

```
cypress/
  e2e/        tests, one file per module
  fixtures/   test data
  pages/      page objects: selectors and page actions
  support/    custom commands and shared checks
```

| Custom command | What it does |
|---|---|
| `cy.newUser()` | Loads the fixture user and gives it a unique email |
| `cy.registerUser(user)` | Registers through the UI |
| `cy.login(user)` | Logs in through the UI once, then reuses the session |
| `cy.createUser(user)`, `cy.deleteUser(user)` | Create and delete an account through the API |
| `cy.addProductsToCart(count)` | Adds random products and returns their names and prices |

## Test data

- A full run registers seven made-up users on the live site and deletes each one afterwards.
- Products are picked at random on every run, so no names are hard-coded.

## Where the site differs from the brief

The tests check what the site really does.

| Brief | Site | Test |
|---|---|---|
| Registration returns 200 or 201 | Returns a 302 redirect, then the confirmation page returns 200 | REG-02 |
| Session is kept in localStorage | Session is kept in a cookie | REG-04 |
| A registered email returns 4xx | Returns 200 and shows an error on the page | REG-06 |
| Missing fields return 4xx | The browser blocks the form, so no request is sent | REG-07, REG-08 |
| Missing fields return 4xx (API) | The 400 is in the response body, not the HTTP status | REG-10 |
| The products page loads from an API | The page is built on the server, so the test calls the API itself and compares the two | API-01 to API-03 |

## Known issue

The site is public and sometimes answers with "This website is under heavy load". A failed test is retried once in terminal runs, and both attempts show in the output. If several tests fail together with that message, wait a minute and run them again.
