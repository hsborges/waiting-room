const baseline = require("./lighthouse-baseline.json");

const origin = "http://localhost:4015";

module.exports = {
  ci: {
    collect: {
      startServerCommand: "node scripts/lighthouse-server.js",
      startServerReadyPattern: "Serving dist",
      url: Object.keys(baseline).map(route => origin + route),
      numberOfRuns: 5
    },
    assert: {
      includePassedAssertions: true,
      assertMatrix: Object.entries(baseline).map(([route, categories]) => ({
        matchingUrlPattern: `^${origin}${route}$`,
        assertions: Object.fromEntries(
          Object.entries(categories).map(([category, { score, tolerance }]) => [
            `categories:${category}`,
            [
              "error",
              {
                minScore: (score - tolerance) / 100,
                aggregationMethod: "median"
              }
            ]
          ])
        )
      }))
    },
    upload: { target: "filesystem", outputDir: ".lighthouseci/reports" }
  }
};
