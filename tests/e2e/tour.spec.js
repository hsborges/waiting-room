import { MESSAGES } from "../../src/messages.ts";
import { expect, openConfig, test } from "./fixtures";

test.use({ storageState: { cookies: [], origins: [] } });

const LONG_TITLE = "Planning ".repeat(12).slice(0, 100);

// Hidden or not: the dialog enters the page before it becomes visible, so
// checking only that it is not visible would pass too early.
const expectNoTour = page =>
  expect(page.getByRole("dialog", { includeHidden: true })).toHaveCount(0);

test("shows the tour on the first visit only", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-01T12:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T12:00:01Z"));
  await page.goto("./");
  await expect(page.getByText("Starting soon")).toBeVisible();
  await page.clock.runFor(2900);
  await expectNoTour(page);

  await page.clock.runFor(100);
  await expect(page.getByText("Welcome!")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("Here you set the timer")).toBeVisible();
  await page.getByRole("button", { name: "Previous" }).click();
  await expect(page.getByText("Welcome!")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("turn the sound on or off")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByText("turn the sound on or off")).toBeHidden();

  await page.reload();
  await expect(page.getByText("Starting soon")).toBeVisible();
  await page.clock.runFor(5000);
  await expectNoTour(page);
});

test("moves through the tour with the keyboard and leaves with Escape", async ({
  page
}) => {
  await page.clock.install();
  await page.goto("./");
  await page.clock.runFor(3000);
  await expect(page.getByText("Welcome!")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByText("Welcome!")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Here you set the timer")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByText("Welcome!")).toBeVisible();

  // The focus does not leave the balloon.
  const next = page.getByRole("button", { name: "Next" });
  const skip = page.getByRole("button", { name: "Skip" });
  for (const button of [skip, next, skip]) {
    await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
  }

  await page.keyboard.press("Escape");
  await expect(page.getByText("Welcome!")).toBeHidden();
  const [cookie] = await page.context().cookies();
  expect(cookie).toMatchObject({ name: "tour", value: "1", path: "/" });
});

test("keeps the focus in the balloon when it goes backwards", async ({
  page
}) => {
  await page.clock.install();
  await page.goto("./");
  await page.clock.runFor(3000);
  await expect(page.getByText("Welcome!")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Skip" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "Next" })).toBeFocused();
});

test("stops at the text when it scrolls, without leaving the balloon", async ({
  page
}) => {
  await page.setViewportSize({ width: 320, height: 180 });
  await page.clock.install();
  await page.goto("./");
  await page.clock.runFor(3000);
  const text = page.locator("#tour-text");
  const skip = page.getByRole("button", { name: "Skip" });
  const next = page.getByRole("button", { name: "Next" });
  await expect(text).toBeVisible();
  for (const [key, stop] of [
    ["Tab", text],
    ["Shift+Tab", next],
    ["Tab", text],
    ["Tab", skip],
    ["Tab", next],
    ["Tab", text],
    ["Tab", skip],
    ["Shift+Tab", text]
  ]) {
    await page.keyboard.press(key);
    await expect(stop).toBeFocused();
  }
  await page.keyboard.press("ArrowDown");
  await expect
    .poll(() => text.evaluate(element => element.scrollTop))
    .toBeGreaterThan(0);
});

test("counts as skipped when the user leaves the screen", async ({ page }) => {
  await page.clock.install();
  await page.goto("./");
  await page.clock.runFor(3000);
  await expect(page.getByText("Welcome!")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("turn the sound on or off")).toBeVisible();
  // The last step leaves the menu clickable.
  await openConfig(page);
  await expect(page.getByTestId("title")).toBeVisible();
  await expectNoTour(page);
  const [cookie] = await page.context().cookies();
  expect(cookie).toMatchObject({ name: "tour", value: "1", path: "/" });
});

test("skips the tour in any step but the last", async ({ page }) => {
  await page.clock.install();
  const skip = page.getByRole("button", { name: "Skip" });
  for (const step of [0, 1]) {
    await page.context().clearCookies();
    await page.goto("./");
    await page.clock.runFor(3000);
    await expect(page.getByText("Welcome!")).toBeVisible();
    for (let i = 0; i < step; i++) await page.keyboard.press("ArrowRight");
    await skip.click();
    await expectNoTour(page);
    await expect(page.getByRole("main")).toBeFocused();
    const [cookie] = await page.context().cookies();
    expect(cookie).toMatchObject({ name: "tour", value: "1", path: "/" });
  }

  await page.context().clearCookies();
  await page.goto("./");
  await page.clock.runFor(3000);
  await expect(skip).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("button", { name: "Close" })).toBeVisible();
  await expect(skip).toHaveCount(0);
});

test("keeps the keys working after a click outside the balloon", async ({
  page
}) => {
  await page.clock.install();
  await page.goto("./");
  await page.clock.runFor(3000);
  const welcome = page.getByText("Welcome!");
  const dialog = page.getByRole("dialog");
  const clickOutside = async () => {
    await page.mouse.click(5, 300);
    await expect(dialog).not.toBeFocused();
  };
  await expect(welcome).toBeVisible();
  await clickOutside();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Here you set the timer")).toBeVisible();
  await expect(dialog).toBeFocused();
  await clickOutside();
  await page.keyboard.press("ArrowLeft");
  await expect(welcome).toBeVisible();
  await clickOutside();
  await page.keyboard.press("Escape");
  await expectNoTour(page);
});

test("leaves the keys to the controls in use during the tour", async ({
  page
}) => {
  await page.clock.install();
  await page.goto("./");
  await page.clock.runFor(3000);
  const welcome = page.getByText("Welcome!");
  const title = page.getByRole("textbox", { name: "Title", exact: true });
  await expect(welcome).toBeVisible();

  await title.click();
  await page.keyboard.press("End");
  await page.keyboard.type("AB");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.type("-");
  await page.keyboard.press("ArrowRight");
  await expect(title).toHaveText("MeetingA-B");
  await page.keyboard.press("Escape");
  await expect(title).toHaveText("Meeting");
  await expect(welcome).toBeVisible();

  await page.keyboard.press("ArrowRight");
  const timerStep = page.getByText("Here you set the timer");
  await expect(timerStep).toBeVisible();
  await page.getByRole("button", { name: "Set timer" }).press("Enter");
  await expect(page.getByLabel("Minutes")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("Minutes")).toHaveCount(0);
  await expect(timerStep).toBeVisible();

  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("turn the sound on or off")).toBeVisible();
  await page.getByRole("button", { name: "Sound" }).click();
  const slider = page.getByRole("slider", { name: "Volume" });
  const volume = await slider.inputValue();
  await slider.press("ArrowLeft");
  expect(await slider.inputValue()).not.toBe(volume);
  await expect(page.getByText("turn the sound on or off")).toBeVisible();
  await page.keyboard.press("Escape");
  await expectNoTour(page);
});

for (const [language, locale] of [
  ["en", "en-US"],
  ["pt", "pt-BR"]
]) {
  test.describe(`on a phone, in ${language}`, () => {
    test.use({ locale, viewport: { width: 360, height: 640 }, hasTouch: true });

    test("fits the three buttons in one row", async ({ page }) => {
      const texts = MESSAGES[language];
      await page.clock.install();
      await page.goto("./");
      await page.clock.runFor(3000);
      await page.getByRole("button", { name: texts.next }).tap();
      const boxes = [];
      for (const name of [texts.skip, texts.previous, texts.next]) {
        boxes.push(await page.getByRole("button", { name }).boundingBox());
      }
      const [skip, , next] = boxes;
      const text = await page.locator("#tour-text").boundingBox();
      expect(new Set(boxes.map(({ y }) => y)).size).toBe(1);
      expect(skip.x).toBeGreaterThanOrEqual(text.x);
      expect(next.x + next.width).toBeLessThanOrEqual(text.x + text.width);
      for (const { height } of boxes) expect(height).toBeGreaterThanOrEqual(44);
      await page.getByRole("button", { name: texts.skip }).tap();
      await expectNoTour(page);
    });
  });

  test.describe(`inside the window, in ${language}`, () => {
    // The long title makes the page scroll. If it were smooth, the button could
    // move between the press and the release of a click, which would be lost.
    test.use({ locale, contextOptions: { reducedMotion: "reduce" } });

    for (const [width, height, title] of [
      [1280, 720, "Meeting"],
      [1000, 500, "Meeting"],
      [360, 640, "Meeting"],
      [1280, 720, LONG_TITLE],
      [1000, 500, LONG_TITLE],
      [360, 640, LONG_TITLE],
      // Shorter than the balloon, whose text scrolls.
      [320, 180, LONG_TITLE]
    ]) {
      test(`keeps the balloon at ${width}x${height} with ${title.length} characters`, async ({
        page,
        browserName
      }) => {
        const texts = MESSAGES[language];
        await page.setViewportSize({ width, height });
        await page.clock.install();
        await page.goto(`./?title=${encodeURIComponent(title)}`);
        await expect(page.getByRole("heading")).toHaveText(title);
        await page.clock.runFor(3000);
        const balloon = page.getByRole("dialog");
        // WebKit rounds its height to place it, and up to half a pixel leaves.
        const ratio = browserName === "webkit" ? 0.99 : 1;
        for (const [text, ...buttons] of [
          [texts.tourMessage, texts.skip, texts.next],
          [texts.tourTimer, texts.skip, texts.previous, texts.next],
          [texts.tourMenu, texts.previous, texts.close]
        ]) {
          await expect(page.locator("#tour-text")).toHaveText(text);
          await expect(balloon).toBeInViewport({ ratio });
          for (const name of buttons) {
            await expect(balloon.getByRole("button", { name })).toBeInViewport({
              ratio: 1
            });
          }
          await balloon.getByRole("button", { name: buttons.at(-1) }).click();
        }
        await expectNoTour(page);
      });
    }
  });
}
