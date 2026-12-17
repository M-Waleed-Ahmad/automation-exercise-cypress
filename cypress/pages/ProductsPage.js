class ProductsPage {
  visit() {
    cy.visit('/products');
  }

  // Yields { id, name, price } for every product on the page.
  products() {
    return cy.get('.features_items .product-image-wrapper').then(($cards) =>
      $cards.toArray().map((card) => ({
        id: Number(card.querySelector('[data-product-id]').dataset.productId),
        name: card.querySelector('.productinfo p').textContent.trim(),
        price: card.querySelector('.productinfo h2').textContent.trim(),
      })),
    );
  }

  addedPopup() {
    return cy.get('#cartModal');
  }

  addToCart(id) {
    cy.get(`.productinfo [data-product-id="${id}"]`).click();
    this.addedPopup().should('be.visible');
    cy.get('.close-modal').click();
    this.addedPopup().should('not.be.visible');
  }

  openDetails(id) {
    cy.get(`.features_items a[href="/product_details/${id}"]`).click();
  }
}

export default new ProductsPage();
