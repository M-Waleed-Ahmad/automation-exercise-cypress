class ProductDetailsPage {
  name() {
    return cy.get('.product-information h2');
  }

  price() {
    return cy.get('.product-information span > span');
  }

  addToCart(quantity) {
    cy.get('#quantity').type(`{selectall}${quantity}`);
    cy.get('.product-information button.cart').click();
    cy.get('#cartModal').should('be.visible');
  }
}

export default new ProductDetailsPage();
