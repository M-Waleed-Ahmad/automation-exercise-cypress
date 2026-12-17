const { defineConfig } = require('cypress');

module.exports = defineConfig({
  allowCypressEnv: false,
  // baseUrl is added with the first real test: Cypress contacts it on every launch.
  e2e: {},
});
