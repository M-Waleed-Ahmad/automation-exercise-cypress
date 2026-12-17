const { defineConfig } = require('cypress');

module.exports = defineConfig({
  allowCypressEnv: false,
  // The site's ads insert text into product names, which breaks name checks.
  blockHosts: [
    '*.googlesyndication.com',
    '*.doubleclick.net',
    '*.adtrafficquality.google',
    'fundingchoicesmessages.google.com',
  ],
  // The live site sometimes drops a connection. Every attempt still shows in the results.
  retries: { runMode: 1, openMode: 0 },
  e2e: {
    baseUrl: 'https://automationexercise.com',
  },
});
