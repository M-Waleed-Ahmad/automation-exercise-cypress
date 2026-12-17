// The Signup / Login page. It holds the login form and the first step of signup.
class LoginPage {
  visit() {
    cy.visit('/login');
  }

  // field: 'name' or 'email'
  signupField(field) {
    return cy.get(`[data-qa="signup-${field}"]`);
  }

  signupError() {
    return cy.get('form[action="/signup"] p');
  }

  // An empty value leaves that field blank.
  submitSignup({ name, email }) {
    if (name) this.signupField('name').type(name);
    if (email) this.signupField('email').type(email);
    cy.get('[data-qa="signup-button"]').click();
  }

  // field: 'email' or 'password'
  loginField(field) {
    return cy.get(`[data-qa="login-${field}"]`);
  }

  loginError() {
    return cy.get('form[action="/login"] p');
  }

  submitLogin({ email, password }) {
    if (email) this.loginField('email').type(email);
    if (password) this.loginField('password').type(password, { log: false });
    cy.get('[data-qa="login-button"]').click();
  }
}

export default new LoginPage();
