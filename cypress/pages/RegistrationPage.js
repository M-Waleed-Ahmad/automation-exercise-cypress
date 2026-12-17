// The account details form (second step of signup) and the confirmation page after it.
class RegistrationPage {
  // field: the input's data-qa value, for example 'first_name'
  field(field) {
    return cy.get(`[data-qa="${field}"]`);
  }

  fillDetails(user) {
    cy.get(`input[name="title"][value="${user.title}"]`).check();
    this.field('password').type(user.password, { log: false });
    this.field('days').select(user.birth_date);
    this.field('months').select(user.birth_month);
    this.field('years').select(user.birth_year);
    this.field('first_name').type(user.firstname);
    this.field('last_name').type(user.lastname);
    this.field('company').type(user.company);
    this.field('address').type(user.address1);
    this.field('address2').type(user.address2);
    this.field('country').select(user.country);
    this.field('state').type(user.state);
    this.field('city').type(user.city);
    this.field('zipcode').type(user.zipcode);
    this.field('mobile_number').type(user.mobile_number);
  }

  submit() {
    cy.get('[data-qa="create-account"]').click();
  }

  accountCreatedMessage() {
    return cy.get('[data-qa="account-created"]');
  }

  continueToHome() {
    cy.get('[data-qa="continue-button"]').click();
  }
}

export default new RegistrationPage();
