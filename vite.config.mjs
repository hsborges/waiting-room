import { createHash } from "node:crypto";
import { globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vue from "@vitejs/plugin-vue";
import { defineConfig, transformWithOxc } from "vite";
import { PAGES, SITE_NAME, SITE_URL } from "./src/metadata.mts";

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

// Only for the build: the development server injects inline styles. `analytics`
// is the ID of Google Analytics, whose hosts are allowed only when there is one.
export function renderPolicy(html, analytics) {
  const hashes = [...html.matchAll(/<script\b[^>]*>(.*?)<\/script\b[^>]*>/gis)]
    .filter(([, script]) => script)
    .map(
      ([, script]) =>
        `'sha256-${createHash("sha256").update(script).digest("base64")}'`
    );
  const scripts = ["'self'", ...hashes, "https://www.youtube.com"];
  const directives = [
    "default-src 'self'",
    "frame-src https://www.youtube-nocookie.com",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'"
  ];
  if (analytics) {
    scripts.push("https://www.googletagmanager.com");
    directives.push("connect-src 'self' https://*.google-analytics.com");
  }
  directives.push(`script-src ${scripts.join(" ")}`);
  return html.replace(
    "<!-- policy -->",
    () =>
      `<meta http-equiv="Content-Security-Policy" content="${directives.join("; ")}" />`
  );
}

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

// In an emergency, src/service-worker-off.ts: see docs/service-worker.md.
const SERVICE_WORKER = "src/service-worker.ts";

// A cache of the service worker: its files, each with its integrity, and a name
// that changes with them.
function describeCache(dir, name, patterns) {
  const hash = data => createHash("sha256").update(data).digest("base64");
  const files = Object.fromEntries(
    globSync(patterns, { cwd: dir })
      .sort()
      .map(file => [file, `sha256-${hash(readFileSync(`${dir}/${file}`))}`])
  );
  return { name: `waiting-room:${name}:${hash(JSON.stringify(files))}`, files };
}

async function renderServiceWorker(dir) {
  const build = {
    // Everything that a screen needs, which the first visit stores.
    app: describeCache(dir, "app", [
      "**/*.html",
      "assets/*",
      "fonts/*.woff2",
      "favicon-*.png",
      "site.webmanifest"
    ]),
    // Stored after the first use.
    music: describeCache(dir, "music", ["audio/*"])
  };
  // Browsers do not read types.
  const { code } = await transformWithOxc(
    readFileSync(SERVICE_WORKER, "utf8"),
    SERVICE_WORKER
  );
  return `self.BUILD = ${JSON.stringify(build)};\n${code}`;
}

let analytics;

// GitHub Pages only knows files: without its own file, /config answers 404 and
// unknown routes show the page of GitHub.
const pages = {
  name: "pages",
  configResolved({ env }) {
    analytics = env.VITE_ANALYTICS;
  },
  transformIndexHtml: (html, { server }) =>
    server ? renderMetadata(html, PAGES.Home) : html,
  async writeBundle({ dir }) {
    const html = readFileSync(`${dir}/index.html`, "utf8");
    const write = (file, page) =>
      writeFileSync(
        `${dir}/${file}`,
        renderPolicy(renderMetadata(html, page), analytics)
      );
    mkdirSync(`${dir}/config`, { recursive: true });
    write("index.html", PAGES.Home);
    write("config/index.html", PAGES.Config);
    write("404.html", PAGES.NotFound);

    writeFileSync(`${dir}/sitemap.xml`, renderSitemap(Object.values(PAGES)));
    // Last, because it has the hash of the other files.
    writeFileSync(`${dir}/sw.js`, await renderServiceWorker(dir));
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
