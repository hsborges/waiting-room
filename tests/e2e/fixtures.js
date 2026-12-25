import fs from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { test as base, expect } from "@playwright/test";
import { MESSAGES } from "../../src/messages.ts";

const DIST = path.resolve("dist");
const BASE_PATH = "/waiting-room/";
const TOUR_SEEN = {
  name: "tour",
  value: "1",
  domain: "localhost",
  path: "/",
  expires: -1,
  httpOnly: false,
  secure: false,
  sameSite: "Lax"
};

// Every request ends here, so nothing reaches the network: the app comes from
// dist/, like GitHub Pages, and YouTube is simulated. The difference: a folder
// without the final slash answers directly, because Playwright sends the target
// of a redirect to the network.
function answer(route) {
  const { hostname, pathname } = new URL(route.request().url());

  if (hostname === "localhost" && pathname.startsWith(BASE_PATH)) {
    let file = path.join(DIST, pathname.slice(BASE_PATH.length));
    if (fs.statSync(file, { throwIfNoEntry: false })?.isDirectory()) {
      file = path.join(file, "index.html");
    }
    return fs.existsSync(file)
      ? route.fulfill({ path: file })
      : route.fulfill({ status: 404, path: path.join(DIST, "404.html") });
  }
  if (hostname === "www.youtube.com" && pathname === "/iframe_api") {
    return route.fulfill({ path: path.join(__dirname, "youtube-api.js") });
  }
  if (
    hostname === "www.youtube-nocookie.com" &&
    pathname.startsWith("/embed/")
  ) {
    return route.fulfill({ contentType: "text/html", body: "" });
  }
  return route.abort();
}

export const test = base.extend({
  storageState: { cookies: [TOUR_SEEN], origins: [] },
  // What the Content Security Policy blocked. A test that expects a violation
  // empties the list.
  // biome-ignore lint/correctness/noEmptyPattern: Playwright requires a pattern
  violations: async ({}, use) => {
    const violations = [];
    await use(violations);
    expect(violations).toEqual([]);
  },
  context: async ({ context, violations }, use) => {
    await context.route("**/*", answer);
    await context.exposeBinding("reportViolation", (_source, violation) =>
      violations.push(violation)
    );
    await context.addInitScript(() =>
      document.addEventListener(
        "securitypolicyviolation",
        ({ effectiveDirective, blockedURI }) =>
          window.reportViolation(`${effectiveDirective} ${blockedURI}`)
      )
    );
    await use(context);
  }
});

export { expect };

// Browser state of a returning user, as version 1.4.0 persisted it.
export function savedConfig(config) {
  const value = JSON.stringify({ config });
  return {
    cookies: [TOUR_SEEN],
    origins: [
      { origin: "http://localhost", localStorage: [{ name: "vuex", value }] }
    ]
  };
}

export const openHome = page => page.locator(`a[href="${BASE_PATH}"]`).click();

export const openConfig = page =>
  page.locator(`a[href="${BASE_PATH}config"]`).click();

export async function saveSong(page, song) {
  await openConfig(page);
  await page.getByTestId("song").fill(song);
  await page.getByText("Save", { exact: true }).click();
}

export async function setTimer(page, minutes, seconds, texts = MESSAGES.en) {
  await page.getByTestId("timer-settings").click();
  await page.getByLabel(texts.minutes).fill(minutes);
  await page.getByLabel(texts.seconds).fill(seconds);
  await page.getByTestId("timer-confirm").click();
}

export async function pressOnVolume(page, key, times = 1) {
  const slider = page.getByRole("slider", { name: "Volume" });
  for (let i = 0; i < times; i++) await slider.press(key);
}

// WebKit keeps the volume in 32 bits: 0.7 becomes 0.699999988079071.
export const expectVolume = (page, volume) =>
  expect
    .poll(() => page.locator("audio").evaluate(audio => audio.volume))
    .toBeCloseTo(volume);

// The last control of the page leaves the focus nowhere, because Playwright has
// no toolbar to receive it. From there, Firefox goes on from the last text
// cursor, and not from the top, as when the focus returns from the toolbar.
export async function pressTab(page) {
  await page.keyboard.press("Tab");
  await page.evaluate(() => {
    if (document.activeElement === document.body)
      getSelection().removeAllRanges();
  });
}

// Each engine refuses the permissions that it does not know. Firefox has none
// for this: playwright.config.js lets it read the clipboard.
const CLIPBOARD = {
  chromium: ["clipboard-read", "clipboard-write"],
  firefox: [],
  webkit: ["clipboard-read"]
};
export const clipboard = {
  permissions: ({ browserName }, use) => use(CLIPBOARD[browserName])
};

// A browser without the sharing of the system that does not let the page copy.
export const denyCopy = page =>
  page.evaluate(() => {
    navigator.share = undefined;
    navigator.clipboard.writeText = () =>
      Promise.reject(new DOMException("Denied", "NotAllowedError"));
  });

// As the browser describes a new version that waits, without a service worker.
export const simulateUpdate = page =>
  page.addInitScript(() => {
    const waiting = Object.assign(new EventTarget(), {
      postMessage: () => undefined
    });
    const registration = { active: {}, waiting };
    navigator.serviceWorker.register = async () =>
      Object.assign(new EventTarget(), registration);
  });

export async function axeViolations(page) {
  // The content of the video belongs to YouTube.
  const { violations } = await new AxeBuilder({ page })
    .exclude("iframe")
    // Off by default in axe, but Lighthouse measures it.
    .options({ rules: { "target-size": { enabled: true } } })
    .analyze();
  return violations.flatMap(({ id, nodes }) =>
    nodes.map(({ target }) => `${id}: ${target}`)
  );
}
