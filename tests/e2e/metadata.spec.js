import { PAGES, SITE_URL } from "../../src/metadata.mts";
import { expect, openConfig, openHome, test } from "./fixtures";

// Parses the HTML as published, without running the app, like a social crawler.
async function openHtml(page, url) {
  const html = await (await page.goto(url)).text();
  return page.evaluate(source => {
    const { head } = new DOMParser().parseFromString(source, "text/html");
    const read = (selector, attribute) =>
      [...head.querySelectorAll(selector)].map(tag =>
        tag.getAttribute(attribute)
      );
    return {
      titles: [...head.querySelectorAll("title")].map(tag => tag.text),
      descriptions: read('meta[name="description"]', "content"),
      canonicals: read('link[rel="canonical"]', "href"),
      robots: read('meta[name="robots"]', "content"),
      cards: read('meta[name="twitter:card"]', "content"),
      og: Object.fromEntries(
        [...head.querySelectorAll('meta[property^="og:"]')].map(tag => [
          tag.getAttribute("property"),
          tag.content
        ])
      ),
      jsonLd: [
        ...head.querySelectorAll('script[type="application/ld+json"]')
      ].map(tag => JSON.parse(tag.text))
    };
  }, html);
}

const local = url => url.replace(SITE_URL, "./");

for (const { path, title, description } of [PAGES.Home, PAGES.Config]) {
  test(`has the metadata of /${path} in the HTML`, async ({ page }) => {
    const metadata = await openHtml(page, `./${path}`);
    expect(metadata).toMatchObject({
      titles: [title],
      descriptions: [description],
      canonicals: [SITE_URL + path],
      robots: [],
      cards: ["summary_large_image"],
      og: {
        "og:title": title,
        "og:description": description,
        "og:url": SITE_URL + path
      }
    });

    const image = await page.goto(local(metadata.og["og:image"]));
    expect(image.status()).toBe(200);
    const size = await page
      .locator("img")
      .evaluate(({ naturalWidth, naturalHeight }) => [
        naturalWidth,
        naturalHeight
      ]);
    expect(size.map(String)).toEqual([
      metadata.og["og:image:width"],
      metadata.og["og:image:height"]
    ]);
  });
}

test("describes the app with structured data on the home page only", async ({
  page
}) => {
  const [data, ...others] = (await openHtml(page, "./")).jsonLd;
  expect(others).toEqual([]);
  expect(data).toMatchObject({ "@type": "WebApplication", url: SITE_URL });
  expect((await openHtml(page, "./config/")).jsonLd).toEqual([]);
});

test("keeps the error page out of search engines", async ({ page }) => {
  expect(await openHtml(page, "./missing/page")).toMatchObject({
    titles: [PAGES.NotFound.title],
    canonicals: [],
    robots: ["noindex"]
  });
});

test("lists in the sitemap only pages that answer 200", async ({ page }) => {
  await page.goto("./");
  const urls = await page.evaluate(async () => {
    const xml = await (await fetch("sitemap.xml")).text();
    const sitemap = new DOMParser().parseFromString(xml, "application/xml");
    return [...sitemap.querySelectorAll("url > loc")].map(
      loc => loc.textContent
    );
  });
  expect(urls).toEqual([SITE_URL, `${SITE_URL}config/`]);
  for (const url of urls) {
    expect((await page.goto(local(url))).status()).toBe(200);
  }
});

test("has a manifest with a name and icons that load", async ({
  page,
  browserName
}) => {
  test.skip(browserName !== "chromium", "Reads the manifest with CDP");
  await page.goto("./");
  const cdp = await page.context().newCDPSession(page);
  const { url, errors, data } = await cdp.send("Page.getAppManifest");
  expect(errors).toEqual([]);

  const manifest = JSON.parse(data);
  const resolve = path => new URL(path, url).pathname;
  expect(manifest.name).toBe("Meeting Waiting Room");
  expect(resolve(manifest.start_url)).toBe("/waiting-room/");
  expect(resolve(manifest.scope)).toBe("/waiting-room/");
  expect(manifest.icons).toHaveLength(2);
  for (const { src, sizes } of manifest.icons) {
    expect((await page.goto(resolve(src))).status()).toBe(200);
    const width = await page.locator("img").evaluate(img => img.naturalWidth);
    expect(`${width}x${width}`).toBe(sizes);
  }
});

test("changes the title of the tab with the route", async ({ page }) => {
  await page.goto("./");
  await expect(page).toHaveTitle(PAGES.Home.title);
  await openConfig(page);
  await expect(page).toHaveTitle(PAGES.Config.title);
  await openHome(page);
  await expect(page).toHaveTitle(PAGES.Home.title);
  await page.goto("./missing/page");
  await expect(page).toHaveTitle(PAGES.NotFound.title);
});
