import cartPage from '../pages/CartPage';
import productDetailsPage from '../pages/ProductDetailsPage';
import productsPage from '../pages/ProductsPage';

// 'Rs. 500' -> 500
const toNumber = (price) => Number(price.replace(/\D/g, ''));

const nameAndPrice = (items) => items.map(({ id, name, price }) => ({ id, name, price }));

// Products are picked at random on each run, so no names are hard-coded.
describe('Products and cart', () => {
  it('CART-01 adds a product picked from the page', () => {
    cy.addProductsToCart(1).then(([product]) => {
      cartPage.visit();

      cartPage.row(product.id).should('be.visible').and('contain.text', product.name);
    });
  });

  it('CART-02 adds several products', () => {
    cy.addProductsToCart(3).then((products) => {
      cartPage.visit();

      cartPage.items().then((items) => {
        expect(items.map(({ id }) => id)).to.have.members(products.map(({ id }) => id));
        expect(items.map(({ quantity }) => quantity)).to.deep.eq([1, 1, 1]);
      });
    });
  });

  it('CART-03 shows the same names and prices as the products page', () => {
    cy.addProductsToCart(2).then((products) => {
      cartPage.visit();

      cartPage.items().then((items) => {
        expect(nameAndPrice(items)).to.have.deep.members(products);
      });
    });
  });

  it('CART-04 shows the same name and price on the details page', () => {
    productsPage.visit();
    productsPage.products().then((products) => {
      const product = Cypress._.sample(products);
      productsPage.openDetails(product.id);

      productDetailsPage.name().should('have.text', product.name);
      productDetailsPage.price().should('have.text', product.price);
    });
  });

  it('CART-05 multiplies the price by the quantity', () => {
    const quantity = 3;

    productsPage.visit();
    productsPage.products().then((products) => {
      productsPage.openDetails(Cypress._.sample(products).id);
    });
    productDetailsPage.addToCart(quantity);
    cartPage.visit();

    cartPage.items().then(([item]) => {
      expect(item.quantity).to.eq(quantity);
      expect(toNumber(item.total)).to.eq(toNumber(item.price) * quantity);
    });
  });

  it('CART-06 removes one product and keeps the other', () => {
    cy.addProductsToCart(2).then(([removed, kept]) => {
      cartPage.visit();
      cartPage.remove(removed.id);

      cartPage.row(removed.id).should('not.exist');
      cartPage.items().then((items) => {
        expect(nameAndPrice(items)).to.deep.eq([kept]);
      });
    });
  });

  it('CART-07 shows the empty message when everything is removed', () => {
    cy.addProductsToCart(2).then((products) => {
      cartPage.visit();
      products.forEach(({ id }) => {
        cartPage.remove(id);
        cartPage.row(id).should('not.exist');
      });
    });

    cartPage.emptyMessage().should('be.visible').and('contain.text', 'Cart is empty!');

    cy.reload();

    cartPage.emptyMessage().should('be.visible');
  });

  it('CART-08 keeps the cart after a reload', () => {
    cy.addProductsToCart(2);
    cartPage.visit();

    cartPage.items().then((before) => {
      cy.reload();

      cartPage.items().should('deep.eq', before);
    });
  });
});
