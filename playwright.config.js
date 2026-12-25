module.exports = {
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // The default is half of the cores, and the runner of CI does nothing else.
  workers: process.env.CI ? "100%" : undefined,
  reporter: "list",
  use: {
    browserName: "chromium",
    // The interface follows the language of the browser.
    locale: "en-US",
    // No server listens here: tests/e2e/fixtures.js answers from dist/.
    baseURL: "http://localhost/waiting-room/",
    // It would answer before the fixtures. Only offline.spec.js allows it.
    serviceWorkers: "block",
    launchOptions: {
      // Only Firefox reads it: it has no permission to read the clipboard.
      firefoxUserPrefs: { "dom.events.testing.asyncClipboard": true }
    }
  }
};
