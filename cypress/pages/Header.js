// The menu at the top of every page.
class Header {
  loggedInUser() {
    return cy.contains('.shop-menu a', 'Logged in as');
  }

  loginLink() {
    return cy.get('.shop-menu a[href="/login"]');
  }

  logoutLink() {
    return cy.get('.shop-menu a[href="/logout"]');
  }
}

export default new Header();
