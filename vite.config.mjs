import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import { PAGES, SITE_NAME, SITE_URL } from "./src/metadata.mjs";

const IMAGE = `${SITE_URL}images/website-card.jpg`;

const webApplication = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: SITE_URL,
  image: IMAGE,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  inLanguage: "en",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: 0, priceCurrency: "USD" }
};

// Numeric references are valid in both HTML and XML.
const escapeMarkup = text =>
  text.replace(/[&<"]/g, char => `&#${char.charCodeAt(0)};`);

export function renderMetadata(html, page) {
  const { path } = page;
  const title = escapeMarkup(page.title);
  const tags = [`<title>${title}</title>`];
  if (path === undefined) {
    tags.push('<meta name="robots" content="noindex" />');
  } else {
    const url = escapeMarkup(SITE_URL + path);
    const description = escapeMarkup(page.description);
    tags.push(
      `<meta name="description" content="${description}" />`,
      `<link rel="canonical" href="${url}" />`,
      '<meta property="og:type" content="website" />',
      `<meta property="og:site_name" content="${escapeMarkup(SITE_NAME)}" />`,
      `<meta property="og:title" content="${title}" />`,
      `<meta property="og:description" content="${description}" />`,
      `<meta property="og:url" content="${url}" />`,
      `<meta property="og:image" content="${escapeMarkup(IMAGE)}" />`,
      '<meta property="og:image:width" content="1080" />',
      '<meta property="og:image:height" content="751" />',
      '<meta property="og:image:alt" content="Waiting room with the title Meeting and the subtitle Starting soon, in white on a dark background" />',
      // Twitter reads the rest from the og: tags.
      '<meta name="twitter:card" content="summary_large_image" />'
    );
  }
  if (path === "") {
    const { description } = page;
    // A `</script>` in a text would end the element.
    const json = JSON.stringify({ ...webApplication, description }).replaceAll(
      "<",
      "\\u003c"
    );
    tags.push(`<script type="application/ld+json">${json}</script>`);
  }
  return html.replace("<!-- metadata -->", () => tags.join("\n    "));
}

export function renderSitemap(pages) {
  const urls = pages
    .filter(({ path }) => path !== undefined)
    .map(
      ({ path }) => `  <url><loc>${escapeMarkup(SITE_URL + path)}</loc></url>\n`
    );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("")}</urlset>\n`;
}

// GitHub Pages only knows files: without its own file, /config answers 404 and
// unknown routes show the page of GitHub.
const pages = {
  name: "pages",
  transformIndexHtml: (html, { server }) =>
    server ? renderMetadata(html, PAGES.Home) : html,
  writeBundle({ dir }) {
    const html = readFileSync(`${dir}/index.html`, "utf8");
    mkdirSync(`${dir}/config`, { recursive: true });
    writeFileSync(`${dir}/index.html`, renderMetadata(html, PAGES.Home));
    writeFileSync(
      `${dir}/config/index.html`,
      renderMetadata(html, PAGES.Config)
    );
    writeFileSync(`${dir}/404.html`, renderMetadata(html, PAGES.NotFound));

    writeFileSync(`${dir}/sitemap.xml`, renderSitemap(Object.values(PAGES)));
  }
};

export default defineConfig(({ command }) => ({
  base: command === "build" ? "/waiting-room/" : "/",
  plugins: [vue(), pages],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) }
  },
  // Only these files: the ones in tests/e2e/ belong to Playwright.
  test: { include: ["tests/unit/**/*.spec.js"] }
}));
