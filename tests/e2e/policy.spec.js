import { expect, savedConfig, test } from "./fixtures";

const SCRIPT = "https://example.com/unlisted.js";

test.use({
  storageState: savedConfig({ song: "https://youtu.be/aaaaaaaaaaa" })
});

for (const path of ["", "config", "missing/page"]) {
  test(`allows YouTube and blocks other scripts in /${path}`, async ({
    page,
    violations
  }) => {
    let served = false;
    await page.route(SCRIPT, route => {
      served = true;
      return route.fulfill({ body: "", contentType: "text/javascript" });
    });

    await page.goto(`./${path}`);
    await expect(page.locator("iframe")).toHaveCount(1);
    expect(violations).toEqual([]);

    await page.evaluate(src => {
      const external = document.createElement("script");
      external.src = src;
      const inline = document.createElement("script");
      inline.text = "window.inlineRan = true";
      document.head.append(external, inline);
    }, SCRIPT);
    await expect
      .poll(() => violations.toSorted())
      .toEqual([`script-src-elem ${SCRIPT}`, "script-src-elem inline"]);
    expect(served).toBe(false);
    expect(await page.evaluate(() => window.inlineRan)).toBeUndefined();
    violations.length = 0;
  });
}

test("sends only the origin to YouTube", async ({ page }) => {
  const request = page.waitForRequest("https://www.youtube.com/iframe_api");
  await page.goto("./config");
  expect((await request).headers().referer).toBe("http://localhost/");
});
