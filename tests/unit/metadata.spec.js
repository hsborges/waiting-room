import { expect, test } from "vitest";
import { renderMetadata, renderSitemap } from "../../vite.config.mjs";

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
