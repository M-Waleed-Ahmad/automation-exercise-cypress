import header from '../pages/Header';
import loginPage from '../pages/LoginPage';
import registrationPage from '../pages/RegistrationPage';

describe('Registration', () => {
  let user;

  beforeEach(() => {
    cy.newUser().then((newUser) => {
      user = newUser;
    });
  });

  // Both signup steps post to /signup. This gives only the second one the alias @createAccount.
  const interceptCreateAccount = (handler = () => {}) =>
    cy.intercept('POST', '/signup', (req) => {
      if (!req.body.includes('form_type=create_account')) return;
      req.alias = 'createAccount';
      handler(req);
    });

  const expectLoggedOut = () => {
    header.loginLink().should('be.visible');
    header.logoutLink().should('not.exist');
  };

  context('with a valid user', () => {
    // Stops the run early if accounts can't be deleted, so they never pile up on the live site.
    before(() => {
      cy.newUser().then((tempUser) => {
        cy.createUser(tempUser).its('responseCode').should('eq', 201);
        cy.deleteUser(tempUser).its('responseCode').should('eq', 200);
      });
    });

    afterEach(() => {
      // 404 means the test stopped before the account was created.
      cy.deleteUser(user).its('responseCode').should('be.oneOf', [200, 404]);
    });

    it('REG-01 registers a new user and logs them in', () => {
      cy.registerUser(user);
      registrationPage.accountCreatedMessage().should('be.visible').and('have.text', 'Account Created!');

      registrationPage.continueToHome();
      header.loggedInUser().should('be.visible').and('contain.text', user.name);
    });

    it('REG-02 sends the right data and gets a success response', () => {
      interceptCreateAccount();
      cy.intercept('GET', '/account_created').as('accountCreated');

      cy.registerUser(user);

      cy.wait('@createAccount').then(({ request, response }) => {
        const sent = Object.fromEntries(new URLSearchParams(request.body));
        expect(sent).to.include({
          title: user.title,
          name: user.name,
          email_address: user.email,
          password: user.password,
          days: user.birth_date,
          months: user.birth_month,
          years: user.birth_year,
          first_name: user.firstname,
          last_name: user.lastname,
          company: user.company,
          address1: user.address1,
          address2: user.address2,
          country: user.country,
          state: user.state,
          city: user.city,
          zipcode: user.zipcode,
          mobile_number: user.mobile_number,
        });
        // The brief expects 200 or 201. This form redirects on success, and the page it leads to returns 200.
        expect(response.statusCode).to.eq(302);
      });
      cy.wait('@accountCreated').its('response.statusCode').should('eq', 200);
    });

    it('REG-03 does not show the confirmation page when the signup request fails', () => {
      interceptCreateAccount((req) => {
        req.reply({ statusCode: 500, headers: { 'content-type': 'text/html' }, body: '<html><body>Error</body></html>' });
      });

      cy.registerUser(user);

      cy.wait('@createAccount').its('response.statusCode').should('eq', 500);
      cy.location('pathname').should('eq', '/signup');
      registrationPage.accountCreatedMessage().should('not.exist');
    });

    it('REG-04 stores the session in a cookie, not in localStorage', () => {
      cy.registerUser(user);
      registrationPage.accountCreatedMessage().should('be.visible');

      cy.getCookie('sessionid').should('exist').its('value').should('not.be.empty');
      cy.getAllLocalStorage().then((storage) => {
        const keys = Object.values(storage).flatMap((items) => Object.keys(items));
        expect(keys.filter((key) => /auth|token|session|user/i.test(key))).to.be.empty;
      });
    });

    it('REG-05 keeps the user logged in after a reload', () => {
      cy.registerUser(user);
      registrationPage.continueToHome();
      header.loggedInUser().should('contain.text', user.name);

      cy.reload();

      header.loggedInUser().should('be.visible').and('contain.text', user.name);
    });

    it('REG-06 rejects an email that is already registered', () => {
      cy.createUser(user).its('responseCode').should('eq', 201);
      cy.intercept('POST', '/signup').as('signup');

      loginPage.visit();
      loginPage.submitSignup(user);

      // The brief expects a 4xx status. The site returns 200 and shows the error on the page.
      cy.wait('@signup').its('response.statusCode').should('eq', 200);
      loginPage.signupError().should('be.visible').and('have.text', 'Email Address already exist!');
      expectLoggedOut();
    });
  });

  context('with invalid input', () => {
    // The browser blocks these forms itself, so the check is its own message and that no request is sent.
    const expectValidationMessage = (field) => field.invoke('prop', 'validationMessage').should('not.be.empty');

    ['name', 'email'].forEach((field) => {
      it(`REG-07 blocks signup when the ${field} is missing`, () => {
        cy.intercept('POST', '/signup', cy.spy().as('signupRequest'));

        loginPage.visit();
        loginPage.submitSignup({ ...user, [field]: '' });

        expectValidationMessage(loginPage.signupField(field));
        cy.get('@signupRequest').should('not.have.been.called');
        expectLoggedOut();
      });
    });

    it('REG-08 blocks account creation when required details are missing', () => {
      loginPage.visit();
      loginPage.submitSignup(user);
      registrationPage.field('password').should('be.visible');
      cy.intercept('POST', '/signup', cy.spy().as('createRequest'));

      registrationPage.submit();

      ['password', 'first_name', 'last_name', 'address', 'state', 'city', 'zipcode', 'mobile_number'].forEach((field) => {
        expectValidationMessage(registrationPage.field(field));
      });
      cy.get('@createRequest').should('not.have.been.called');
      expectLoggedOut();
    });

    it('REG-09 blocks signup when the email format is invalid', () => {
      cy.intercept('POST', '/signup', cy.spy().as('signupRequest'));

      loginPage.visit();
      loginPage.submitSignup({ ...user, email: 'not-an-email' });

      expectValidationMessage(loginPage.signupField('email'));
      cy.get('@signupRequest').should('not.have.been.called');
    });

    it('REG-10 rejects an API signup without an email', () => {
      cy.createUser(Cypress._.omit(user, 'email')).should((body) => {
        expect(body.responseCode).to.eq(400);
        expect(body.message).to.include('email');
      });
    });
  });
});
