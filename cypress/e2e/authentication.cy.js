import header from '../pages/Header';
import loginPage from '../pages/LoginPage';
import { expectLoggedInAs, expectLoggedOut, expectValidationMessage } from '../support/assertions';

describe('Authentication', () => {
  context('with a registered user', () => {
    let user;

    before(() => {
      cy.newUser().then((newUser) => {
        user = newUser;
        cy.createUser(user).its('responseCode').should('eq', 201);
      });
    });

    after(() => {
      cy.deleteUser(user).its('responseCode').should('eq', 200);
    });

    it('AUTH-01 logs in through the login form', () => {
      loginPage.visit();
      loginPage.submitLogin(user);

      expectLoggedInAs(user.name);
    });

    it('AUTH-02 logs in with the custom command', () => {
      cy.login(user);
      cy.visit('/');

      expectLoggedInAs(user.name);
    });

    it('AUTH-03 keeps the user logged in after a reload', () => {
      cy.login(user);
      cy.visit('/');
      expectLoggedInAs(user.name);

      cy.reload();

      expectLoggedInAs(user.name);
    });

    it('AUTH-04 logs the user out', () => {
      cy.login(user);
      cy.visit('/');

      header.logoutLink().click();

      cy.location('pathname').should('eq', '/login');
      expectLoggedOut();
    });

    it('AUTH-05 stays logged out after leaving the login page', () => {
      cy.login(user);
      cy.visit('/');
      header.logoutLink().click();
      cy.location('pathname').should('eq', '/login');

      cy.visit('/');
      expectLoggedOut();

      cy.reload();
      expectLoggedOut();
    });

    it('AUTH-06 rejects a wrong password', () => {
      loginPage.visit();
      loginPage.submitLogin({ ...user, password: 'wrong-password' });

      loginPage.loginError().should('be.visible').and('have.text', 'Your email or password is incorrect!');
      expectLoggedOut();
    });
  });

  ['email', 'password'].forEach((field) => {
    it(`AUTH-07 blocks login when the ${field} is missing`, () => {
      cy.intercept('POST', '/login', cy.spy().as('loginRequest'));
      cy.newUser().then((user) => {
        loginPage.visit();
        loginPage.submitLogin({ ...user, [field]: '' });
      });

      expectValidationMessage(loginPage.loginField(field));
      cy.get('@loginRequest').should('not.have.been.called');
      expectLoggedOut();
    });
  });
});
