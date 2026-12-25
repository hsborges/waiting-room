module.exports = {
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: {
    browserName: "chromium",
    // No server listens here: tests/e2e/fixtures.js answers from dist/.
    baseURL: "http://localhost/waiting-room/"
  }
};
