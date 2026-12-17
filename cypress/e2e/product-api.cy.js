import productsPage from '../pages/ProductsPage';

describe('Product API', () => {
  // The products page is built on the server and never calls this API, so the request is sent from the page here.
  beforeEach(() => {
    cy.intercept('GET', '/api/productsList').as('productsList');
    productsPage.visit();
    cy.window().then((win) => {
      win.fetch('/api/productsList');
    });
    cy.wait('@productsList').its('response').as('response');
  });

  it('API-01 returns a list of products', function () {
    const { responseCode, products } = JSON.parse(this.response.body);

    expect(this.response.statusCode).to.eq(200);
    expect(responseCode).to.eq(200);
    expect(products).to.be.an('array').that.is.not.empty;
  });

  it('API-02 returns every expected field for each product', function () {
    const { products } = JSON.parse(this.response.body);

    products.forEach(({ id, name, price, brand, category }) => {
      expect(id, 'id').to.be.a('number');
      expect(name, `name of product ${id}`).to.be.a('string').that.is.not.empty;
      expect(price, `price of product ${id}`).to.match(/^Rs\. \d+$/);
      expect(brand, `brand of product ${id}`).to.be.a('string').that.is.not.empty;
      expect(category.category, `category of product ${id}`).to.be.a('string').that.is.not.empty;
      expect(category.usertype.usertype, `user type of product ${id}`).to.be.a('string').that.is.not.empty;
    });
  });

  it('API-03 matches the products shown on the page', function () {
    const { products } = JSON.parse(this.response.body);

    productsPage.products().then((shown) => {
      expect(shown).to.have.deep.members(products.map(({ id, name, price }) => ({ id, name, price })));
    });
  });
});
