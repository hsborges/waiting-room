import { MESSAGES } from "../../src/messages.ts";
import {
  denyCopy,
  expect,
  openConfig,
  openHome,
  setTimer,
  simulateUpdate,
  test
} from "./fixtures";

const { en, pt } = MESSAGES;
const VIDEO = "https://youtu.be/aaaaaaaaaaa";
const button = (page, name) => page.getByRole("button", { name, exact: true });
const choose = (page, language) =>
  page.getByTestId("language").selectOption(language);
const stored = page =>
  page.evaluate(() => JSON.parse(localStorage.getItem("waiting-room"))?.config);

// No text or accessible name of the other language, and nothing cut or wider
// than the window.
async function expectOnly(page, language) {
  const other = language === "pt" ? en : pt;
  await expect(page.locator("html")).toHaveAttribute("lang", language);
  const found = await page.evaluate(() => {
    const texts = [document.title];
    const walker = document.createTreeWalker(document.body, 4);
    while (walker.nextNode()) {
      const { parentElement, data } = walker.currentNode;
      // The names of the languages are always the same.
      if (!parentElement.closest("noscript, option")) texts.push(data.trim());
    }
    for (const element of document.querySelectorAll("[aria-label]"))
      texts.push(element.getAttribute("aria-label"));
    const { scrollWidth, clientWidth } = document.documentElement;
    const cut = [...document.querySelectorAll("button, a")]
      .filter(element => element.scrollWidth > element.clientWidth + 1)
      .filter(element => element.clientWidth > 0)
      .map(element => element.textContent);
    return { texts, cut, overflow: scrollWidth - clientWidth };
  });
  const same = Object.values(language === "pt" ? pt : en);
  const foreign = Object.values(other)
    .flatMap(text => (typeof text === "object" ? Object.values(text) : text))
    .filter(text => !same.includes(text));
  expect(found.texts.filter(text => foreign.includes(text))).toEqual([]);
  expect(found.cut).toEqual([]);
  expect(found.overflow).toBeLessThanOrEqual(0);
}

for (const [language, locale] of [
  ["pt", "pt-BR"],
  ["en", "en-GB"]
]) {
  const texts = MESSAGES[language];

  test.describe(`in a browser in ${locale}, at 360px`, () => {
    test.use({ locale, viewport: { width: 360, height: 720 } });

    test("shows every screen in its language", async ({ page }) => {
      await page.goto("./?song=invalid&startsAt=2020-01-01T00:00Z&title=A");
      await expect(page.getByText(texts.linkOpened)).toBeVisible();
      await expect(page.getByText(texts.defaultSubtitle)).toBeVisible();
      await expect(page).toHaveTitle(texts.pageTitles.Home);
      await expectOnly(page, language);
      await button(page, texts.close).click();

      await page.getByTestId("timer-settings").click();
      await expectOnly(page, language);
      await page.getByLabel(texts.startTime).check();
      await expectOnly(page, language);
      await page.getByLabel(texts.duration).check();
      await page.getByLabel(texts.minutes).fill("1501");
      await page.getByTestId("timer-confirm").click();
      await expect(page.getByRole("alert")).toHaveText(texts.timerTooLong);
      await expectOnly(page, language);
      await page.getByLabel(texts.minutes).fill("5");
      await page.getByTestId("timer-confirm").click();
      await expect(page.locator(".timer").getByRole("status")).toHaveText(
        texts.timerStarted
      );
      await expectOnly(page, language);
      await denyCopy(page);
      await button(page, texts.share).click();
      await expect(page.getByRole("alert")).toContainText(texts.notCopied);
      await expectOnly(page, language);
      await setTimer(page, "0", "1", texts);
      await expect(page.getByText(texts.startingNow)).toBeVisible();
      await expectOnly(page, language);

      await openConfig(page);
      await expect(page).toHaveTitle(texts.pageTitles.Config);
      await expect(page.getByText(texts.linkInSettings)).toBeVisible();
      await page.getByTestId("song").fill("invalid");
      await button(page, texts.save).click();
      await expect(page.getByRole("alert")).toHaveText(texts.songError);
      await expectOnly(page, language);
      await page.getByTestId("song").fill(VIDEO);
      await page.getByLabel(texts.showPlayer).check();
      await button(page, texts.save).click();
      await expect(button(page, texts.saved)).toBeVisible();
      await expect(button(page, texts.movePlayer)).toBeAttached();
      await expectOnly(page, language);

      await page.goto("./missing");
      await expect(page).toHaveTitle(texts.pageTitles.NotFound);
      await expect(page.getByRole("heading")).toHaveText(texts.pageNotFound);
      await expectOnly(page, language);
    });

    test("announces a new version and a missing YouTube in its language", async ({
      page
    }) => {
      await simulateUpdate(page);
      await page.route("https://www.youtube.com/iframe_api", route =>
        route.abort()
      );
      await page.goto("./config");
      await page.getByTestId("song").fill(VIDEO);
      await button(page, texts.save).click();
      await expect(page.getByText(texts.youtubeUnavailable)).toBeVisible();
      await expect(page.getByText(texts.updateReady)).toBeVisible();
      // The notices do not cover the buttons, even in a short window.
      await page.setViewportSize({ width: 360, height: 640 });
      for (const name of ["defaults", "save", "copyLink", "update"]) {
        await button(page, texts[name]).click({ trial: true });
      }
      await expectOnly(page, language);
    });

    test.describe("in the first visit", () => {
      test.use({ storageState: { cookies: [], origins: [] } });

      test("shows the tour in its language", async ({ page }) => {
        await page.clock.install();
        await page.goto("./");
        await page.clock.runFor(3000);
        for (const [text, next] of [
          [texts.tourMessage, texts.next],
          [texts.tourTimer, texts.next],
          [texts.tourMenu, texts.close]
        ]) {
          await expect(page.locator("#tour-text")).toHaveText(text);
          await expectOnly(page, language);
          await button(page, next).click();
        }
        await expect(page.getByRole("dialog")).toHaveCount(0);
      });
    });
  });
}

for (const [language, locale] of [
  ["pt", "pt-BR"],
  ["en", "en-GB"]
]) {
  const texts = MESSAGES[language];

  test.describe(`the settings in ${locale}`, () => {
    test.use({ locale });
    const boxes = page =>
      Promise.all(
        ["language", "theme"].map(id => page.getByTestId(id).boundingBox())
      );

    test("show the buttons in 1280x720 without scrolling", async ({ page }) => {
      const names = [texts.defaults, texts.save, texts.copyLink];
      const expectVisible = async () => {
        for (const name of names) {
          await expect(button(page, name)).toBeInViewport({ ratio: 1 });
        }
      };
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.goto("./config");
      await expectVisible();
      const [first, second] = await boxes(page);
      expect(second.y).toBe(first.y);
      expect(second.x).toBeGreaterThan(first.x + first.width);
      // The buttons do not move when "Show player" appears.
      const { y } = await button(page, texts.save).boundingBox();
      await page.getByTestId("song").fill(VIDEO);
      await expect(page.getByLabel(texts.showPlayer)).toBeVisible();
      expect((await button(page, texts.save).boundingBox()).y).toBe(y);
      await page.getByTestId("song").fill("");

      // The most that the screen shows: the notice of a link and an error.
      await page.goto("./?title=A");
      await openConfig(page);
      await expect(page.getByText(texts.linkInSettings)).toBeVisible();
      await page.getByTestId("song").fill("invalid");
      await button(page, texts.save).click();
      await expect(page.getByRole("alert")).toHaveText(texts.songError);
      await page.evaluate(() => scrollTo(0, 0));
      await expectVisible();

      // Tab goes from left to right and from the top to the bottom.
      await page.getByTestId("language").focus();
      let last = { x: 0, y: 0 };
      for (let i = 0; i < 8; i++) {
        const { x, y } = await page.locator(":focus").boundingBox();
        expect(y > last.y || (y === last.y && x > last.x)).toBe(true);
        last = { x, y };
        if (i < 7) await page.keyboard.press("Tab");
      }
      await expect(button(page, texts.copyLink)).toBeFocused();
    });

    test("have one column on phones", async ({ page }) => {
      for (const width of [360, 600]) {
        await page.setViewportSize({ width, height: 720 });
        await page.goto("./config");
        await expect(page.getByTestId("theme")).toBeVisible();
        const [first, second] = await boxes(page);
        expect(second.x).toBe(first.x);
        expect(second.y).toBeGreaterThan(first.y + first.height);
      }
    });
  });
}

test("changes at once and keeps the choice, but not what was not saved", async ({
  page
}) => {
  await page.goto("./config");
  await page.getByTestId("title").fill("Algorithms");
  await choose(page, "pt");
  await expect(page.getByRole("heading")).toHaveText(pt.options);
  await expect(page).toHaveTitle(pt.pageTitles.Config);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt");
  await expect(page.getByTestId("title")).toHaveValue("Algorithms");
  await expect(page.getByTestId("subtitle")).toHaveValue(pt.defaultSubtitle);
  expect(await stored(page)).toBeUndefined();

  await page.reload();
  await expect(page.getByTestId("language")).toHaveValue("pt");
  await expect(page.getByTestId("title")).toHaveValue(pt.defaultTitle);
  await button(page, pt.defaults).click();
  await expect(page.getByTestId("language")).toHaveValue("pt");
});

test("translates the default texts, but never a typed one", async ({
  page
}) => {
  await page.goto("./");
  const title = page.getByRole("heading");
  // The same as the default, but typed.
  await page.getByRole("textbox", { name: "Subtitle" }).fill("Soon");
  await page.keyboard.press("Enter");
  await openConfig(page);
  await page.getByTestId("subtitle").fill(en.defaultSubtitle);
  await button(page, en.save).click();
  await choose(page, "pt");
  await openHome(page);
  await expect(title).toHaveText(pt.defaultTitle);
  await expect(page.getByText(en.defaultSubtitle)).toBeVisible();
  await page.reload();
  await expect(title).toHaveText(pt.defaultTitle);
  await expect(page.getByText(en.defaultSubtitle)).toBeVisible();
});

test("the language chosen in the room of a link stays, but not the room", async ({
  page
}) => {
  await page.goto("./?title=Meeting");
  await openConfig(page);
  await choose(page, "pt");
  await openHome(page);
  await expect(page.getByRole("heading")).toHaveText("Meeting");
  await expect(page.getByText(pt.linkOpened)).toBeVisible();
  expect(await stored(page)).toBeUndefined();

  const other = await page.context().newPage();
  await other.goto("./");
  await expect(other.getByRole("heading")).toHaveText(pt.defaultTitle);
});

test("warns when the choice is not stored", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  await page.goto("./config");
  await choose(page, "pt");
  await expect(page.getByRole("alert")).toHaveText(pt.notSaved);
});

test.describe("copy link", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });

  test("copies the default texts as they are on the screen", async ({
    page
  }) => {
    await page.goto("./config");
    await choose(page, "pt");
    await button(page, pt.copyLink).click();
    await expect(button(page, pt.copied)).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(Object.fromEntries(new URL(copied).searchParams)).toEqual({
      title: pt.defaultTitle,
      subtitle: pt.defaultSubtitle,
      song: ""
    });
  });
});
