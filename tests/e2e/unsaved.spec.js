import { MESSAGES } from "../../src/messages.ts";
import { THEMES } from "../../src/themes.ts";
import {
  axeViolations,
  expect,
  openConfig,
  openHome,
  simulateUpdate,
  test
} from "./fixtures";

const { en, pt } = MESSAGES;
const VIDEO = "https://youtu.be/aaaaaaaaaaa";
const dialog = page => page.getByRole("dialog");
const choose = (page, name) =>
  dialog(page).getByRole("button", { name, exact: true }).click();
const stored = page =>
  page.evaluate(() => JSON.parse(localStorage.getItem("waiting-room"))?.config);
const isHome = page => expect(page).toHaveURL(/\/waiting-room\/$/);
const isConfig = page => expect(page).toHaveURL(/\/waiting-room\/config$/);

// What the browser asks before it unloads the page. The answer is to leave.
function unloads(page) {
  const asked = [];
  page.on("dialog", async native => {
    asked.push(native.type());
    await native.accept();
  });
  return asked;
}

async function change(page, url = "./") {
  await page.goto(url);
  await openConfig(page);
  await page.getByTestId("title").fill("Algorithms");
}

const exits = {
  "the menu": openHome,
  "the back button": page => page.goBack()
};

for (const [name, exit] of Object.entries(exits)) {
  test.describe(`by ${name}`, () => {
    test("saves and leaves", async ({ page }) => {
      await change(page);
      await exit(page);
      await expect(dialog(page)).toHaveAccessibleName(en.unsaved);
      expect(await stored(page)).toBeUndefined();
      await choose(page, en.save);
      await isHome(page);
      await expect(page.getByRole("heading")).toHaveText("Algorithms");
      expect((await stored(page)).title).toBe("Algorithms");
    });

    test("discards and leaves", async ({ page }) => {
      await change(page);
      await exit(page);
      await choose(page, en.discard);
      await isHome(page);
      await expect(page.getByRole("heading")).toHaveText(en.defaultTitle);
      expect(await stored(page)).toBeUndefined();
      await openConfig(page);
      await expect(page.getByTestId("title")).toHaveValue(en.defaultTitle);
    });

    test("keeps editing, and asks again", async ({ page }) => {
      await change(page);
      for (const stay of [
        () => choose(page, en.keepEditing),
        () => page.keyboard.press("Escape")
      ]) {
        await exit(page);
        await expect(dialog(page)).toBeVisible();
        await stay();
        await expect(dialog(page)).toHaveCount(0);
        await isConfig(page);
        await expect(page.getByTestId("title")).toHaveValue("Algorithms");
        expect(await stored(page)).toBeUndefined();
      }
    });
  });
}

test("does not ask when nothing changed", async ({ page }) => {
  const asked = unloads(page);
  await change(page);
  // Undone by hand, in fields that had nothing saved.
  await page.getByTestId("title").fill(en.defaultTitle);
  await page.getByTestId("song").fill(VIDEO);
  await page.getByTestId("song").fill("");
  await page.getByTestId("theme").selectOption("ocean");
  await page.getByTestId("theme").selectOption("weave");
  await openHome(page);
  await isHome(page);

  await openConfig(page);
  await page.getByTestId("language").selectOption("pt");
  await openHome(page);
  await isHome(page);

  await openConfig(page);
  await page.getByTestId("title").fill("Algorithms");
  await page.getByText(pt.save, { exact: true }).click();
  await openHome(page);
  await isHome(page);

  await openConfig(page);
  await page.getByTestId("title").fill("Other");
  await page.getByText(pt.defaults, { exact: true }).click();
  await page.reload();
  await openHome(page);
  await isHome(page);
  expect(asked).toEqual([]);
});

test("the browser asks before a reload only with changes", async ({ page }) => {
  const asked = unloads(page);
  await change(page);
  await page.reload();
  expect(asked).toEqual(["beforeunload"]);
  await page.reload();
  await page.getByTestId("title").fill("Algorithms");
  await openHome(page);
  await choose(page, en.discard);
  await isHome(page);
  await page.reload();
  expect(asked).toEqual(["beforeunload"]);
});

test("does not save an invalid song and returns to it", async ({ page }) => {
  await change(page);
  await page.getByTestId("song").fill("invalid");
  await openHome(page);
  await choose(page, en.save);
  await expect(dialog(page)).toHaveCount(0);
  await isConfig(page);
  await expect(page.getByRole("alert")).toHaveText(en.songError);
  await expect(page.getByTestId("song")).toBeFocused();
  expect(await stored(page)).toBeUndefined();
});

test("stays to say that the browser did not store the changes", async ({
  page
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  await change(page);
  await openHome(page);
  await choose(page, en.save);
  await expect(page.getByRole("alert")).toHaveText(en.notSaved);
  await isConfig(page);
  // Already warned: the changes last until the page closes.
  await openHome(page);
  await expect(page.getByRole("heading")).toHaveText("Algorithms");
});

test("works with the keyboard and gives the focus back", async ({ page }) => {
  await change(page);
  const home = page.getByRole("link", { name: en.home });
  const button = name => dialog(page).getByRole("button", { name });
  await home.focus();
  await page.keyboard.press("Enter");
  await expect(button(en.keepEditing)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(home).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(button(en.keepEditing)).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(button(en.discard)).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(button(en.save)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(home).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(button(en.keepEditing)).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  await isHome(page);
  await expect(page.getByRole("main")).toBeFocused();
});

test("saves the room of a link only by choice", async ({ page }) => {
  await page.goto("./?title=Algorithms");
  await openConfig(page);
  await openHome(page);
  await isHome(page);

  await openConfig(page);
  await page.getByTestId("subtitle").fill("Soon");
  await openHome(page);
  await expect(dialog(page)).toContainText(en.linkInSettings);
  await choose(page, en.keepEditing);
  await openHome(page);
  await choose(page, en.discard);
  await isHome(page);
  await expect(page.getByText(en.defaultSubtitle)).toBeVisible();
  expect(await stored(page)).toBeUndefined();

  await openConfig(page);
  await page.getByTestId("subtitle").fill("Soon");
  await openHome(page);
  await choose(page, en.save);
  await isHome(page);
  expect(await stored(page)).toMatchObject({
    title: "Algorithms",
    subtitle: "Soon"
  });
});

test("asks once before an update", async ({ page }) => {
  const asked = unloads(page);
  await simulateUpdate(page);
  await page.addInitScript(() => {
    const { register } = navigator.serviceWorker;
    // The real worker answers with a reload.
    navigator.serviceWorker.register = async () => {
      const registration = await register();
      registration.waiting.postMessage = message => {
        if (message === "chosen") location.reload();
      };
      return registration;
    };
  });
  await change(page, "./");
  const update = page.getByRole("button", { name: en.update });
  await update.click();
  await choose(page, en.keepEditing);
  await expect(update).toBeFocused();
  await expect(page.getByTestId("title")).toHaveValue("Algorithms");

  await update.click();
  const reloaded = page.waitForEvent("load");
  await choose(page, en.save);
  await reloaded;
  await expect(page.getByTestId("title")).toHaveValue("Algorithms");
  expect(asked).toEqual([]);
});

for (const [language, locale] of [
  ["en", "en-GB"],
  ["pt", "pt-BR"]
]) {
  const texts = MESSAGES[language];

  test.describe(`in ${locale}`, () => {
    test.use({ locale, hasTouch: true });

    test("fits every window, in every theme", async ({ page }) => {
      await change(page, "./?title=A");
      for (const [width, height] of [
        [1280, 720],
        [1000, 500],
        [360, 640]
      ]) {
        await page.setViewportSize({ width, height });
        // A theme only changes colors: one window is enough to check them all.
        const themes = width === 1280 ? THEMES : [THEMES[0]];
        for (const theme of themes) {
          await page.evaluate(id => {
            document.documentElement.dataset.theme = id;
          }, theme);
          await openHome(page);
          await expect(dialog(page)).toBeInViewport({ ratio: 1 });
          await expect(dialog(page)).toHaveAccessibleName(texts.unsaved);
          for (const name of ["save", "discard", "keepEditing"]) {
            const button = dialog(page).getByRole("button", {
              name: texts[name],
              exact: true
            });
            await expect(button).toBeInViewport({ ratio: 1 });
            expect((await button.boundingBox()).height).toBeCloseTo(44);
          }
          expect(await axeViolations(page)).toEqual([]);
          await dialog(page)
            .getByRole("button", { name: texts.keepEditing })
            .tap();
          await expect(dialog(page)).toHaveCount(0);
        }
      }
    });
  });
}
