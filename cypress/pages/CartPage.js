class CartPage {
  visit() {
    cy.visit('/view_cart');
  }

  row(id) {
    return cy.get(`#product-${id}`);
  }

  // Yields { id, name, price, quantity, total } for every row in the cart.
  items() {
    return cy.get('#cart_info_table tbody tr').then(($rows) =>
      $rows.toArray().map((row) => {
        const text = (selector) => row.querySelector(selector).textContent.trim();
        return {
          id: Number(row.id.replace('product-', '')),
          name: text('.cart_description a'),
          price: text('.cart_price'),
          quantity: Number(text('.cart_quantity')),
          total: text('.cart_total_price'),
        };
      }),
    );
  }

  remove(id) {
    this.row(id).find('.cart_quantity_delete').click();
  }

  emptyMessage() {
    return cy.get('#empty_cart');
  }
}

export default new CartPage();
