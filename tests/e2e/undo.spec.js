import { MESSAGES } from "../../src/messages.ts";
import { THEMES } from "../../src/themes.ts";
import {
  axeViolations,
  expect,
  openConfig,
  openHome,
  savedConfig,
  test
} from "./fixtures";

const { en } = MESSAGES;
const SAVED = {
  title: "Algorithms",
  subtitle: "Back in 5 minutes",
  song: "https://youtu.be/aaaaaaaaaaa",
  showPlayer: true,
  theme: "ocean"
};
const DEFAULTS = {
  title: null,
  subtitle: null,
  song: null,
  showPlayer: false,
  theme: "weave"
};

const button = (page, name) => page.getByRole("button", { name, exact: true });
const stored = page =>
  page.evaluate(() => JSON.parse(localStorage.getItem("waiting-room"))?.config);

async function expectFields(page, { title, subtitle, song, theme }) {
  const checkbox = page.getByRole("checkbox");
  await expect(page.getByTestId("title")).toHaveValue(title);
  await expect(page.getByTestId("subtitle")).toHaveValue(subtitle);
  await expect(page.getByTestId("song")).toHaveValue(song);
  await expect(page.getByTestId("theme")).toHaveValue(theme);
  if (song === SAVED.song) await expect(checkbox).toBeChecked();
}

test.use({ storageState: savedConfig(SAVED) });

test("brings back every saved option, also after a reload", async ({
  page
}) => {
  await page.goto("./config");
  await expectFields(page, SAVED);
  await button(page, en.defaults).click();
  await expect(page.getByTestId("title")).toHaveValue(en.defaultTitle);
  expect(await stored(page)).toEqual(DEFAULTS);

  await button(page, en.undo).click();
  await expectFields(page, SAVED);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "ocean");
  await expect(page.locator("iframe")).toBeVisible();
  expect(await stored(page)).toEqual(SAVED);
  await expect(button(page, en.defaults)).toBeVisible();
  await page.reload();
  await expectFields(page, SAVED);
});

test("brings back what was typed, still not saved", async ({ page }) => {
  await page.goto("./config");
  await page.getByTestId("title").fill("Typed");
  await page.getByTestId("song").fill("invalid");
  await button(page, en.defaults).click();
  await button(page, en.undo).click();
  await expectFields(page, { ...SAVED, title: "Typed", song: "invalid" });
  await expect(page.getByRole("alert")).toHaveText(en.songError);
  expect(await stored(page)).toEqual(SAVED);

  await openHome(page);
  await expect(page.getByRole("dialog")).toHaveAccessibleName(en.unsaved);
});

test("brings back the room of a link without saving it", async ({ page }) => {
  await page.goto("./?title=From+the+link");
  await openConfig(page);
  await button(page, en.defaults).click();
  await expect(page.getByTestId("title")).toHaveValue(en.defaultTitle);
  await button(page, en.undo).click();
  await page.reload();
  await expectFields(page, { ...SAVED, title: "From the link" });
  await expect(page.getByText(en.linkInSettings)).toBeVisible();
  expect(await stored(page)).toEqual(SAVED);
});

test("lasts until a change, a save or leaving the screen", async ({ page }) => {
  await page.goto("./config");
  await button(page, en.defaults).click();
  // The language is not one of the options that it erases.
  await page.getByTestId("language").selectOption("pt");
  await expect(button(page, MESSAGES.pt.undo)).toBeVisible();
  await page.getByTestId("language").selectOption("en");

  await page.getByTestId("title").fill("New");
  await expect(button(page, en.undo)).toHaveCount(0);
  // Nothing to lose anymore: the fields show the defaults again.
  await page.getByTestId("title").fill(en.defaultTitle);
  await expect(button(page, en.undo)).toBeVisible();

  await button(page, en.save).click();
  await expect(button(page, en.undo)).toHaveCount(0);

  await button(page, en.defaults).click();
  await expect(button(page, en.undo)).toBeVisible();
  // The defaults are saved: there is nothing to ask.
  await openHome(page);
  await openConfig(page);
  await expect(button(page, en.defaults)).toBeVisible();
});

test("turns off the sound that started after the defaults", async ({
  page
}) => {
  await page.goto("./config");
  await button(page, en.defaults).click();
  await page.getByTestId("sound-toggle").click();
  await expect(page.locator("audio")).toHaveJSProperty("paused", false);
  await button(page, en.undo).click();
  await expect(page.locator("iframe")).toHaveAttribute("data-state", "cued");
});

for (const [language, locale] of [
  ["en", "en-GB"],
  ["pt", "pt-BR"]
]) {
  const texts = MESSAGES[language];

  test.describe(`in ${locale}`, () => {
    test.use({ locale, hasTouch: true });

    test("is announced, and fits every window in every theme", async ({
      page
    }) => {
      await page.goto("./config");
      const status = page.getByRole("status");
      for (const [width, height] of [
        [1280, 720],
        [1000, 500],
        [360, 640]
      ]) {
        await page.setViewportSize({ width, height });
        // A theme only changes colors: one window is enough to check them all.
        const themes = width === 1280 ? THEMES : [THEMES[0]];
        for (const theme of themes) {
          await button(page, texts.defaults).tap();
          await expect(status).toHaveText(texts.defaultsRestored);
          await page.evaluate(id => {
            document.documentElement.dataset.theme = id;
          }, theme);
          const undo = button(page, texts.undo);
          if (height === 720) {
            await page.evaluate(() => scrollTo(0, 0));
            await expect(undo).toBeInViewport({ ratio: 1 });
          }
          expect(await undo.boundingBox()).toMatchObject({
            width: 150,
            height: 44
          });
          expect(
            await undo.evaluate(({ scrollWidth, clientWidth }) => ({
              fits: scrollWidth <= clientWidth
            }))
          ).toEqual({ fits: true });
          // The shape, and not only the color, tells it from "Save".
          const border = element => getComputedStyle(element).borderTopWidth;
          expect(await undo.evaluate(border)).toBe("2px");
          expect(await button(page, texts.save).evaluate(border)).toBe("0px");
          expect(await axeViolations(page)).toEqual([]);
          await undo.tap();
          await expect(status).toHaveText(texts.defaultsUndone);
        }
      }
    });
  });
}
