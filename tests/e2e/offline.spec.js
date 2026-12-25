import { createHash } from "node:crypto";
import fs from "node:fs";
import express from "express";
import { transformWithOxc } from "vite";
import { MESSAGES } from "../../src/messages.ts";
import {
  expect,
  openConfig,
  openHome,
  savedConfig,
  saveSong,
  setTimer,
  test
} from "./fixtures";

const SONG = "https://youtu.be/aaaaaaaaaaa";
const NOTICE = MESSAGES.en.youtubeUnavailable;
const MUSIC = "/waiting-room/audio/jazz_blues.mp3";
// The worker of these tests is then not installed: no server listens. The tests
// with a server, below, run in every engine.
const NOT_ANSWERED =
  "Playwright answers the requests of a service worker only in Chromium";

test.use({ serviceWorkers: "allow" });
test.skip(
  !fs.readFileSync("dist/sw.js", "utf8").includes('"fetch"'),
  "The build has the emergency service worker"
);

// The first visit ends when the service worker has stored the app.
async function visit(page, path = "./") {
  await page.goto(path);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller))
    )
    .toBe(true);
}

const refuse = route => route.abort("internetdisconnected");

async function disconnect(context) {
  await context.route("**/*", refuse);
  await context.setOffline(true);
}

async function reconnect(context) {
  await context.unroute("**/*", refuse);
  await context.setOffline(false);
}

const stored = page =>
  page.evaluate(async () => {
    const urls = [];
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      urls.push(...(await cache.keys()).map(({ url }) => url));
    }
    return urls;
  });

// The browser looks for a new service worker without asking Playwright, so these
// tests need a server, on a free port. `changes` replaces its files.
const updateTest = test.extend({
  // biome-ignore lint/correctness/noEmptyPattern: Playwright requires a pattern
  site: async ({}, use) => {
    const changes = {};
    const app = express();
    app.use("/waiting-room", (request, response, next) => {
      const change = changes[request.path];
      if (change) response.type(change.type).send(change.body);
      else next();
    });
    app.use("/waiting-room", express.static("dist"));
    const server = app.listen(0, "localhost");
    await new Promise(resolve => server.once("listening", resolve));
    const origin = `http://localhost:${server.address().port}`;
    const stop = () => {
      server.close();
      server.closeAllConnections();
    };
    await use({ origin, changes, stop });
    stop();
  },
  baseURL: async ({ site }, use) => use(`${site.origin}/waiting-room/`),
  context: async ({ context, site }, use) => {
    await context.route(`${site.origin}/**`, route => route.continue());
    await use(context);
  }
});

// Publishes the current build again as another version: its start page has a
// mark, which changes its integrity and the name of the cache.
function publish({ changes }, version) {
  const hash = data => createHash("sha256").update(data).digest("base64");
  const html = fs.readFileSync("dist/index.html", "utf8");
  const newHtml = html.replace("<html", `<html data-version="${version}"`);
  const worker = fs
    .readFileSync("dist/sw.js", "utf8")
    .replace(hash(html), hash(newHtml))
    .replace("waiting-room:app:", `waiting-room:app:${version}`);
  for (const path of ["/", "/index.html"]) {
    changes[path] = { type: "html", body: newHtml };
  }
  changes["/sw.js"] = { type: "js", body: worker };
}

const findUpdate = page =>
  page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    await registration.update();
  });

const waiting = page =>
  page.evaluate(async () =>
    Boolean((await navigator.serviceWorker.ready).waiting)
  );

// Playwright runs its scripts as if the user had clicked.
const pretendUntouched = target =>
  target.addInitScript(() =>
    Object.defineProperty(navigator, "userActivation", {
      value: { hasBeenActive: false }
    })
  );

const version = page => page.locator("html").getAttribute("data-version");

test("opens every screen without a connection after the first visit", async ({
  page,
  context,
  browserName
}) => {
  test.skip(browserName !== "chromium", NOT_ANSWERED);
  const failures = [];
  page.on("requestfailed", request => {
    // Not Google Analytics, which the deploy has.
    if (request.url().includes("/waiting-room/")) failures.push(request.url());
  });

  await visit(page);
  await disconnect(context);
  await page.reload();
  await expect(page.getByText("Starting soon")).toBeVisible();
  await openConfig(page);
  await expect(page.getByText("Options")).toBeVisible();
  await page.goto("./config");
  await expect(page.getByText("Options")).toBeVisible();
  await page.goto("./config/");
  await expect(page.getByText("Options")).toBeVisible();
  await page.goto("./missing/page");
  await expect(page.getByText("Page not found")).toBeVisible();
  await page.evaluate(() => document.fonts.load("16px Bungee"));
  expect(failures).toEqual([]);
});

test("opens a link without a connection and never stores its address", async ({
  page,
  context,
  browserName
}) => {
  test.skip(browserName !== "chromium", NOT_ANSWERED);
  await visit(page, "./?title=Private");
  await disconnect(context);
  await page.goto("./?title=Algorithms&subtitle=Room%202");
  await expect(page.getByText("Algorithms", { exact: true })).toBeVisible();
  await expect(page.getByText("Room 2", { exact: true })).toBeVisible();

  const urls = await stored(page);
  expect(urls).toContain("http://localhost/waiting-room/index.html");
  expect(urls.filter(url => url.includes("?"))).toEqual([]);
});

test("stores the music only after its first use and answers its parts", async ({
  page,
  context,
  browserName
}) => {
  test.skip(browserName !== "chromium", NOT_ANSWERED);
  const size = fs.statSync("dist/audio/jazz_blues.mp3").size;
  const hasMusic = async () =>
    (await stored(page)).some(url => url.endsWith(MUSIC));

  await visit(page);
  expect(await hasMusic()).toBe(false);
  await page.getByTestId("sound-toggle").click();
  await expect.poll(hasMusic).toBe(true);

  await disconnect(context);
  await page.reload();
  await page.getByTestId("sound-toggle").click();
  await expect
    .poll(() => page.locator("audio").evaluate(audio => audio.currentTime))
    .toBeGreaterThan(0);
  await page.locator("audio").evaluate(audio => {
    audio.currentTime = audio.duration / 2;
  });
  await expect
    .poll(() => page.locator("audio").evaluate(audio => audio.seeking))
    .toBe(false);

  const ask = range =>
    page.evaluate(
      async ([url, range]) => {
        const response = await fetch(url, { headers: { Range: range } });
        return [
          response.status,
          response.headers.get("Content-Range"),
          (await response.arrayBuffer()).byteLength
        ];
      },
      [MUSIC, range]
    );
  expect(await ask("bytes=0-1")).toEqual([206, `bytes 0-1/${size}`, 2]);
  expect(await ask(`bytes=${size - 5}-`)).toEqual([
    206,
    `bytes ${size - 5}-${size - 1}/${size}`,
    5
  ]);
  expect(await ask(`bytes=${size}-`)).toEqual([416, `bytes */${size}`, 0]);
});

test("does not store YouTube", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", NOT_ANSWERED);
  await visit(page);
  await saveSong(page, SONG);
  await expect(page.locator("iframe")).toHaveCount(1);
  expect((await stored(page)).filter(url => url.includes("youtube"))).toEqual(
    []
  );
});

updateTest(
  "applies a new version by itself when nobody uses the page",
  async ({ page, site }) => {
    await pretendUntouched(page);
    await visit(page);
    publish(site, "2");
    await page.reload();
    await expect.poll(() => version(page)).toBe("2");
    // Only the caches of the new version stay.
    await expect
      .poll(() =>
        page.evaluate(async () =>
          (await caches.keys()).filter(name => name.includes(":app:"))
        )
      )
      .toEqual([expect.stringContaining("waiting-room:app:2")]);
  }
);

updateTest(
  "applies a new version by itself in a tab open since the first visit",
  async ({ page, site }) => {
    await pretendUntouched(page);
    // No reload: the page opened without a service worker.
    await visit(page);
    publish(site, "2");
    await findUpdate(page);
    await expect.poll(() => version(page)).toBe("2");
  }
);

updateTest(
  "does not interrupt a countdown to apply a new version",
  async ({ page, site }) => {
    await pretendUntouched(page);
    await visit(page);
    await setTimer(page, "10", "00");
    await page.evaluate(() => {
      window.sameLoad = true;
    });
    publish(site, "2");
    await findUpdate(page);
    await expect.poll(() => waiting(page)).toBe(true);
    await expect(page.getByText(/^09:5\d$/)).toBeVisible();
    expect(await page.evaluate(() => window.sameLoad)).toBe(true);

    // Nor does a reload, which keeps the countdown but forgets the click.
    await page.reload();
    await expect(page.getByText(/^09:5\d$/)).toBeVisible();
    await expect.poll(() => waiting(page)).toBe(true);
    expect(await version(page)).toBeNull();

    // The user can choose to apply it.
    await openConfig(page);
    const reloaded = page.waitForEvent("load");
    await page.getByRole("button", { name: "Update" }).click();
    await reloaded;
    await openHome(page);
    await expect(page.getByText(/^09:[45]\d$/)).toBeVisible();
    await page.reload();
    expect(await version(page)).toBe("2");
  }
);

updateTest(
  "does not change the version of another tab",
  async ({ page, context, site }) => {
    await pretendUntouched(context);
    await visit(page);
    await setTimer(page, "10", "00");
    await page.evaluate(() => {
      window.sameLoad = true;
    });

    publish(site, "2");
    // The new version does not have the code that this tab has not loaded yet.
    const worker = site.changes["/sw.js"];
    worker.body = worker.body.replace(/"assets\/Configure[^,]+,/g, "");
    const other = await context.newPage();
    await other.goto("./config");
    await expect(other.getByRole("button", { name: "Update" })).toBeVisible();
    expect(await waiting(other)).toBe(true);

    // Even by the user's choice, the countdown and the code of the tab stay.
    site.stop();
    await other.getByRole("button", { name: "Update" }).click();
    await expect
      .poll(() =>
        page.evaluate(async () => {
          const { waiting, active } = await navigator.serviceWorker.ready;
          return !waiting && active.state;
        })
      )
      .toBe("activated");
    expect(await page.evaluate(() => window.sameLoad)).toBe(true);
    await expect(page.getByText(/^09:5\d$/)).toBeVisible();
    await openConfig(page);
    await expect(page.getByText("Options")).toBeVisible();
  }
);

updateTest(
  "keeps the language chosen after an update and without a connection",
  async ({ page, site }) => {
    const { pt } = MESSAGES;
    await visit(page, "./config");
    await page.getByTestId("language").selectOption("pt");
    publish(site, "2");
    await findUpdate(page);
    const reloaded = page.waitForEvent("load");
    await page.getByRole("button", { name: pt.update }).click();
    await reloaded;
    await expect(page.getByRole("heading")).toHaveText(pt.options);

    site.stop();
    await page.goto("./");
    expect(await version(page)).toBe("2");
    await expect(page.getByRole("heading")).toHaveText(pt.defaultTitle);
    await openConfig(page);
    await expect(page.getByTestId("language")).toHaveValue("pt");
  }
);

updateTest(
  "has the saved theme before the app starts, after an update and offline",
  async ({ page, site }) => {
    // What the page has when its empty body arrives, before the app runs.
    await page.addInitScript(() =>
      new MutationObserver((_changes, observer) => {
        const app = document.getElementById("app");
        if (!app) return;
        observer.disconnect();
        const { theme } = document.documentElement.dataset;
        window.start = { theme, children: app.childElementCount };
      }).observe(document, { childList: true, subtree: true })
    );
    const start = () => page.evaluate(() => window.start);
    const saved = { theme: "ocean", children: 0 };

    await visit(page, "./config");
    expect(await start()).toEqual({ children: 0 });
    await page.getByTestId("theme").selectOption("ocean");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    publish(site, "2");
    await findUpdate(page);
    const reloaded = page.waitForEvent("load");
    await page.getByRole("button", { name: "Update" }).click();
    await reloaded;
    expect(await start()).toEqual(saved);

    site.stop();
    await page.goto("./");
    expect(await version(page)).toBe("2");
    expect(await start()).toEqual(saved);
    await expect(page.locator("#app")).toHaveCSS(
      "background-image",
      /^linear-gradient\(135deg/
    );
  }
);

updateTest("does not reload a page in use", async ({ page, site }) => {
  await visit(page);
  await openConfig(page);
  await page.getByTestId("title").fill("Not saved yet");
  publish(site, "2");
  await findUpdate(page);
  await expect(page.getByRole("button", { name: "Update" })).toBeVisible();
  await expect(page.getByTestId("title")).toHaveValue("Not saved yet");
});

updateTest("keeps the notice of a link", async ({ page, site }) => {
  await pretendUntouched(page);
  await visit(page);
  publish(site, "2");
  await page.goto("./?title=Algorithms");
  await expect.poll(() => waiting(page)).toBe(true);
  await expect(page.getByText("This room came from a link")).toBeVisible();
});

updateTest(
  "turns itself off with the emergency service worker",
  async ({ page, site }) => {
    await visit(page);
    await page.evaluate(() => caches.open("another-project"));
    let loads = 0;
    page.on("load", () => loads++);
    const file = "src/service-worker-off.ts";
    const { code: body } = await transformWithOxc(
      fs.readFileSync(file, "utf8"),
      file
    );
    site.changes["/sw.js"] = { type: "js", body };
    await page.reload();
    await expect
      .poll(() => page.evaluate(() => caches.keys()))
      .toEqual(["another-project"]);
    await page.waitForLoadState("networkidle");
    await expect
      .poll(() =>
        page.evaluate(
          async () => (await navigator.serviceWorker.getRegistrations()).length
        )
      )
      .toBe(0);
    await expect(page.getByText("Starting soon")).toBeVisible();
    expect(loads).toBeLessThanOrEqual(2);
  }
);

test.describe("with a YouTube song", () => {
  test.use({ storageState: savedConfig({ song: SONG }) });

  test("says that YouTube needs a connection and recovers", async ({
    page,
    context,
    browserName
  }) => {
    test.skip(browserName !== "chromium", NOT_ANSWERED);
    const notice = page.getByText(NOTICE);
    const player = page.locator("iframe");

    await visit(page);
    await expect(player).toHaveCount(1);
    await expect(notice).toHaveCount(0);

    await disconnect(context);
    await page.reload();
    await expect(notice).toBeVisible();
    await expect(player).toHaveCount(0);

    await reconnect(context);
    await expect(player).toHaveCount(1);
    await expect(notice).toHaveCount(0);
  });

  test("tries again when the sound is turned on", async ({ page }) => {
    // The browser does not know about a network without internet access.
    let connected = false;
    await page.route("https://www.youtube.com/iframe_api", route =>
      connected ? route.fallback() : route.abort()
    );

    await page.goto("./");
    await expect(page.getByText(NOTICE)).toBeVisible();
    connected = true;
    await page.getByTestId("sound-toggle").click();
    await expect(page.locator("iframe")).toHaveAttribute(
      "data-state",
      "playing"
    );
    await expect(page.getByText(NOTICE)).toHaveCount(0);
  });
});
