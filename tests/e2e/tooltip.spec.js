import { MESSAGES } from "../../src/messages.ts";
import {
  axeViolations,
  expect,
  pressTab,
  savedConfig,
  setTimer,
  test
} from "./fixtures";

const SONG = "https://youtu.be/aaaaaaaaaaa";
const DELAY = 500;

const tooltip = page => page.locator(".tooltip");
const control = (page, name) =>
  page.locator(`:is(a, button)[aria-label="${name}"]`);

// The pointer leaves the previous control first, as a real one does.
async function hover(page, locator) {
  await page.mouse.move(1, 300);
  await locator.hover();
}

async function tabTo(page, locator) {
  for (let i = 0; i < 20; i++) {
    await pressTab(page);
    if (await locator.evaluate(element => element === document.activeElement))
      return;
  }
  throw new Error(`Tab does not reach ${locator}`);
}

async function expectName(page, locator, name) {
  await expect(tooltip(page)).toHaveText(name);
  // The name of the control has it once: the tooltip is hidden from it.
  await expect(locator).toHaveAccessibleName(name);
  await expect(tooltip(page)).toHaveAttribute("aria-hidden", "true");

  const box = await tooltip(page).boundingBox();
  const own = await locator.boundingBox();
  const { width, height } = page.viewportSize();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(width);
  expect(box.y + box.height).toBeLessThanOrEqual(height);
  expect(box.y + box.height <= own.y || box.y >= own.y + own.height).toBe(true);
}

test.beforeEach(({ page }) => page.clock.install());

for (const [language, locale] of [
  ["en", "en-US"],
  ["pt", "pt-BR"]
]) {
  for (const [width, height] of [
    [1280, 720],
    [1000, 500],
    [360, 900]
  ]) {
    test.describe(`in ${language}, ${width}x${height}`, () => {
      const texts = MESSAGES[language];
      test.use({
        locale,
        viewport: { width, height },
        storageState: savedConfig({ song: SONG, showPlayer: true })
      });

      test("shows the name of every icon on hover and focus", async ({
        page
      }) => {
        const check = async names => {
          // A new control that only has an icon needs its tooltip.
          const labels = await page
            .locator(":is(a, button)[aria-label]")
            .evaluateAll(elements =>
              elements
                .filter(element => !element.textContent.trim())
                .map(element => element.ariaLabel)
            );
          expect(labels.sort()).toEqual([...names].sort());

          for (const name of names) {
            const locator = control(page, name);
            await hover(page, locator);
            await page.clock.runFor(DELAY);
            await expectName(page, locator, name);
            await page.mouse.move(1, 300);
            await expect(tooltip(page)).toHaveCount(0);

            await tabTo(page, locator);
            await expectName(page, locator, name);
            await page.keyboard.press("Escape");
            await expect(tooltip(page)).toHaveCount(0);
            await expect(locator).toBeFocused();
          }
        };
        const player = [texts.movePlayer, texts.resizePlayer];
        const menu = [
          texts.sound,
          texts.share,
          texts.fullscreen,
          texts.options
        ];

        await page.goto("./");
        await expect(page.locator("iframe")).toBeVisible();
        await setTimer(page, "05", "00", texts);
        await check([...menu, texts.setTimer, texts.pauseTimer, ...player]);

        await page.getByTestId("timer-settings").click();
        await check([...menu, texts.confirmTimer, ...player]);

        await page.goto("./config");
        await expect(page.getByTestId("song")).toBeVisible();
        await check([texts.sound, texts.home, ...player]);
      });
    });
  }
}

test("waits before it appears and stays until the pointer leaves", async ({
  page
}) => {
  await page.goto("./");
  await control(page, "Share").hover();
  await page.clock.runFor(DELAY - 100);
  await expect(tooltip(page)).toHaveCount(0);
  await page.clock.runFor(100);
  await expect(tooltip(page)).toBeVisible();

  // Across the gap, slowly, to the name itself.
  const { x, y, width, height } = await tooltip(page).boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2, { steps: 30 });
  await page.clock.runFor(60000);
  await expect(tooltip(page)).toHaveText("Share");
  expect(await axeViolations(page)).toEqual([]);

  await page.mouse.move(1, 300);
  await expect(tooltip(page)).toHaveCount(0);
});

test("closes with Esc, without moving the pointer, until it returns", async ({
  page
}) => {
  await page.goto("./");
  await hover(page, control(page, "Options"));
  await page.clock.runFor(DELAY);
  await expect(tooltip(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tooltip(page)).toHaveCount(0);
  await page.clock.runFor(DELAY * 4);
  await expect(tooltip(page)).toHaveCount(0);

  await hover(page, control(page, "Options"));
  await page.clock.runFor(DELAY);
  await expect(tooltip(page)).toBeVisible();
});

test("the first Esc closes only the tooltip", async ({ page }) => {
  await page.goto("./");
  await page.getByTestId("timer-settings").click();
  await tabTo(page, control(page, "Confirm timer"));
  await expect(tooltip(page)).toHaveText("Confirm timer");
  await page.keyboard.press("Escape");
  await expect(tooltip(page)).toHaveCount(0);
  await expect(page.locator("form")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("form")).toHaveCount(0);
});

test("follows the name of the control", async ({ page }) => {
  await page.goto("./");
  await setTimer(page, "05", "00");
  await tabTo(page, control(page, "Pause timer"));
  await expect(tooltip(page)).toHaveText("Pause timer");
  await page.keyboard.press("Space");
  await expect(tooltip(page)).toHaveText("Resume timer");
});

test("does not appear for a click or a focus that the app moves", async ({
  page
}) => {
  await page.goto("./");
  await page.getByTestId("sound-toggle").click();
  await page.clock.runFor(DELAY * 4);
  await expect(tooltip(page)).toHaveCount(0);

  await page.mouse.move(1, 300);
  await tabTo(page, control(page, "Set timer"));
  await page.keyboard.press("Enter");
  await page.keyboard.type("5");
  await page.keyboard.press("Enter");
  await expect(control(page, "Set timer")).toBeFocused();
  await page.clock.runFor(DELAY * 4);
  await expect(tooltip(page)).toHaveCount(0);
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("does not appear after a touch", async ({ page }) => {
    await page.goto("./");
    for (const id of ["sound-toggle", "timer-settings", "timer-confirm"]) {
      await page.getByTestId(id).tap();
      await page.clock.runFor(DELAY * 4);
      await expect(tooltip(page)).toHaveCount(0);
    }
  });
});
