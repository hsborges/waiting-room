import { expect, test } from "vitest";
import {
  renderMetadata,
  renderPolicy,
  renderSitemap
} from "../../vite.config.mjs";

const TEXT = '</script> & "quotes"';
const ESCAPED = "&#60;/script> &#38; &#34;quotes&#34;";

test("escapes the texts in the HTML and in the structured data", () => {
  const html = renderMetadata("<!-- metadata -->", {
    path: "",
    title: TEXT,
    description: TEXT
  });
  expect(html).toContain(`<title>${ESCAPED}</title>`);
  expect(html).toContain(`<meta name="description" content="${ESCAPED}" />`);
  expect(html).toContain(`<meta property="og:title" content="${ESCAPED}" />`);
  expect(html).toContain(
    `<meta property="og:description" content="${ESCAPED}" />`
  );

  // Up to the first `</script>`, like the HTML parser.
  const [, json] = html.match(
    /<script type="application\/ld\+json">(.*?)<\/script>/
  );
  expect(json).not.toContain("<");
  expect(JSON.parse(json).description).toBe(TEXT);
});

test("escapes the addresses in the sitemap", () => {
  expect(renderSitemap([{ path: "?a=1&b=<" }])).toContain(
    "?a=1&#38;b=&#60;</loc>"
  );
});

const policyOf = (html, analytics) =>
  renderPolicy(`<!-- policy -->${html}`, analytics).match(
    /^<meta http-equiv="Content-Security-Policy" content="([^"]+)" \/>/
  )[1];

test("allows the hosts of Google Analytics only with an ID", () => {
  expect(policyOf("")).not.toMatch(/google|connect-src/);
  const policy = policyOf("", "G-TEST");
  expect(policy).toMatch(
    /script-src [^;]*https:\/\/www\.googletagmanager\.com/
  );
  expect(policy).toMatch(
    /connect-src [^;]*https:\/\/\*\.google-analytics\.com/
  );
});

test("allows inline scripts only by their hash", () => {
  const policy = policyOf(
    '<script type="module" src="/a.js"></script><script>alert(1 < 2)</script>'
  );
  // printf 'alert(1 < 2)' | openssl dgst -sha256 -binary | base64
  expect(policy.match(/'sha256-[^']+'/g)).toEqual([
    "'sha256-sNrEwoN+m2QWFx3xSWF5tXbMBCa9HAFJjjrCn0gRwZg='"
  ]);
  expect(policy).not.toContain("unsafe-");
});
