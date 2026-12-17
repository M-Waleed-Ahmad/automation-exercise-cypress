import header from '../pages/Header';
import loginPage from '../pages/LoginPage';
import productsPage from '../pages/ProductsPage';
import registrationPage from '../pages/RegistrationPage';

// The API sends JSON labelled as HTML, so Cypress does not parse it for us.
const accountApi = (method, path, body) =>
  cy.request({ method, url: path, form: true, body }).then((response) => JSON.parse(response.body));

// Yields the fixture user with an email nobody has registered yet.
Cypress.Commands.add('newUser', () =>
  cy.fixture('user').then((user) => ({
    ...user,
    email: `qa.${Date.now()}.${Cypress._.random(1e6)}@example.com`,
  })),
);

// Registers through the UI and stops on the confirmation page.
Cypress.Commands.add('registerUser', (user) => {
  loginPage.visit();
  loginPage.submitSignup(user);
  registrationPage.fillDetails(user);
  registrationPage.submit();
});

// Logs in through the UI once, then reuses that session in later tests.
Cypress.Commands.add('login', (user) => {
  cy.session(
    user.email,
    () => {
      loginPage.visit();
      loginPage.submitLogin(user);
      header.loggedInUser().should('be.visible');
    },
    {
      // Logging out ends the session on the server, so ask the site rather than trust the cookie.
      validate: () => cy.request('/').its('body').should('include', 'Logged in as'),
    },
  );
});

// Adds random products to the cart and yields their id, name and price.
Cypress.Commands.add('addProductsToCart', (count) => {
  productsPage.visit();
  return productsPage.products().then((products) => {
    const picked = Cypress._.sampleSize(products, count);
    picked.forEach(({ id }) => productsPage.addToCart(id));
    return cy.wrap(picked);
  });
});

// Set up and clean up accounts through the API, which is faster than the UI.
// Both yield the response body. Its responseCode is the real result: the HTTP status is always 200.
Cypress.Commands.add('createUser', (user) => accountApi('POST', '/api/createAccount', user));

Cypress.Commands.add('deleteUser', ({ email, password }) =>
  accountApi('DELETE', '/api/deleteAccount', { email, password }),
);
