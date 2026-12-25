import fs from "fs";
import path from "path";
import { test as base, expect } from "@playwright/test";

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
// dist/ (404 for missing files, like GitHub Pages) and YouTube is simulated.
function answer(route) {
  const { hostname, pathname } = new URL(route.request().url());

  if (hostname === "localhost" && pathname.startsWith(BASE_PATH)) {
    const file = path.join(
      DIST,
      pathname.slice(BASE_PATH.length) || "index.html"
    );
    return fs.existsSync(file)
      ? route.fulfill({ path: file })
      : route.fulfill({ status: 404 });
  }
  if (hostname === "www.youtube.com" && pathname === "/iframe_api") {
    return route.fulfill({ path: path.join(__dirname, "youtube-api.js") });
  }
  if (hostname === "www.youtube.com" && pathname.startsWith("/embed/")) {
    return route.fulfill({ contentType: "text/html", body: "" });
  }
  return route.abort();
}

export const test = base.extend({
  storageState: { cookies: [TOUR_SEEN], origins: [] },
  context: async ({ context }, use) => {
    await context.route("**/*", answer);
    await use(context);
  }
});

export { expect };

// For assertions under test.fail: they always wait for the whole timeout.
export const expectKnownBug = expect.configure({ timeout: 1000 });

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

// --- Fields whose component will be replaced: only these helpers change. ---

// vue2-timepicker (#22)
export async function setTimer(page, minutes, seconds) {
  await page.getByTestId("timer-settings").click();
  await page.getByRole("textbox").click();
  const lists = page.getByRole("list");
  await lists
    .nth(0)
    .getByText(minutes, { exact: true })
    .click();
  await lists
    .nth(1)
    .getByText(seconds, { exact: true })
    .click();
  // The open list covers the page: a click outside closes it.
  await page.mouse.click(5, 5);
  await page.getByTestId("timer-confirm").click();
}

// vue-slider-component (#24)
export async function pressOnVolume(page, key, times = 1) {
  await page.getByTestId("sound-toggle").hover();
  await page.getByRole("slider").click();
  for (let i = 0; i < times; i++) await page.keyboard.press(key);
}
