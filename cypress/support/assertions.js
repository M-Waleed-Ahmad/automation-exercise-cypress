import header from '../pages/Header';

export const expectLoggedInAs = (name) => header.loggedInUser().should('be.visible').and('contain.text', name);

export const expectLoggedOut = () => {
  header.loginLink().should('be.visible');
  header.logoutLink().should('not.exist');
};

// The browser blocks invalid forms itself, so its own message is the one to check.
export const expectValidationMessage = (field) => field.invoke('prop', 'validationMessage').should('not.be.empty');
