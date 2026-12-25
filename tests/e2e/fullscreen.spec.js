import {
  axeViolations,
  denyCopy,
  expect,
  openConfig,
  openHome,
  savedConfig,
  setTimer,
  test
} from "./fixtures";

const VIDEO = "https://youtu.be/aaaaaaaaaaa";

// A control that starts to fade would still count as visible.
test.use({ contextOptions: { reducedMotion: "reduce" } });

const button = page => page.getByTestId("fullscreen");
const isFullscreen = page =>
  page.evaluate(() => document.fullscreenElement !== null);

async function expectControls(page, visible) {
  const opacity = visible ? "1" : "0";
  await expect(page.locator(".menu")).toHaveCSS("opacity", opacity);
  await expect(page.locator("footer")).toHaveCSS("opacity", opacity);
  if (!visible) {
    for (const control of await page.locator(".controls, .handle").all())
      await expect(control).toHaveCSS("opacity", "0");
    await expect(page.locator("h1")).toHaveCSS("cursor", "none");
  }
}

async function enter(page) {
  await button(page).click();
  await expect(button(page)).toHaveAttribute("aria-pressed", "true");
  expect(await isFullscreen(page)).toBe(true);
}

test.beforeEach(async ({ page }) => {
  // Paused, or the time of a slow machine would also count.
  await page.clock.install({ time: new Date("2026-01-01T12:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T12:00:01Z"));
});

test("enters and leaves the full screen", async ({ page }) => {
  await page.goto("./");
  await expect(button(page)).toHaveAccessibleName("Full screen");
  await expect(button(page)).toHaveAttribute("aria-pressed", "false");
  await enter(page);

  await button(page).click();
  await expect(button(page)).toHaveAttribute("aria-pressed", "false");
  expect(await isFullscreen(page)).toBe(false);
  await page.clock.runFor(10000);
  await expectControls(page, true);

  await enter(page);
  // axe waits for timers.
  await page.clock.resume();
  expect(await axeViolations(page)).toEqual([]);
});

test("shows the controls when the browser leaves the full screen", async ({
  page
}) => {
  await page.goto("./");
  await enter(page);
  await page.clock.runFor(3000);
  await expectControls(page, false);
  // As Esc does, without telling the page which key it was.
  await page.evaluate(() => document.exitFullscreen());
  await expect(button(page)).toHaveAttribute("aria-pressed", "false");
  await expectControls(page, true);
  await page.clock.runFor(10000);
  await expectControls(page, true);
});

test("hides the controls without use, and any use brings them back", async ({
  page
}) => {
  await page.goto("./");
  await setTimer(page, "10", "00");
  await page.clock.runFor(10000);
  await expectControls(page, true);

  await enter(page);
  await page.clock.runFor(2900);
  await expectControls(page, true);
  await page.clock.runFor(100);
  await expectControls(page, false);
  await expect(page.getByRole("heading")).toBeVisible();
  await expect(page.getByText("Starting soon")).toBeVisible();
  await expect(page.getByRole("timer")).toBeVisible();

  const uses = [
    () => page.mouse.move(300, 300),
    // Over the timer and the title, which show something on hover.
    () => page.getByRole("timer").hover(),
    () => page.getByRole("heading").getByRole("textbox").hover(),
    () => page.mouse.wheel(0, 10),
    () => page.keyboard.press("Shift")
  ];
  for (const use of uses) {
    await use();
    await expectControls(page, true);
    await page.clock.runFor(3000);
    await expectControls(page, false);
    await expect(page.locator("h1 .editable")).toHaveCSS(
      "outline-style",
      "none"
    );
  }
});

test("closes an open tooltip with its control", async ({ page }) => {
  await page.goto("./");
  await enter(page);
  await page.mouse.move(300, 300);
  await button(page).hover();
  await page.clock.runFor(500);
  await expect(page.locator(".tooltip")).toHaveText("Full screen");
  await expectControls(page, true);
  // The browser may take long to send it, so the tooltip cannot wait for it.
  await page.evaluate(() => {
    const block = event => event.stopImmediatePropagation();
    window.addEventListener("pointerleave", block, true);
  });
  await page.clock.runFor(2500);
  expect(await page.locator(".tooltip").count()).toBe(0);
  await expectControls(page, false);

  // Back with the pointer still over the control, which is not a new hover.
  await page.keyboard.press("Shift");
  await expectControls(page, true);
  await page.clock.runFor(2000);
  expect(await page.locator(".tooltip").count()).toBe(0);

  await page.mouse.move(300, 300);
  await button(page).hover();
  await page.clock.runFor(500);
  await expect(page.locator(".tooltip")).toHaveText("Full screen");
});

test("never hides a control with the focus", async ({ page }) => {
  await page.goto("./");
  await button(page).focus();
  await page.keyboard.press("Enter");
  await expect(button(page)).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("main")).toBeFocused();
  await page.clock.runFor(3000);
  await expectControls(page, false);

  await page.keyboard.press("Tab");
  await expect(page.getByTestId("sound-toggle")).toBeFocused();
  await expectControls(page, true);
  await page.clock.runFor(10000);
  await expectControls(page, true);

  // The mouse leaves the focus on the button, but nobody is using it.
  await page.mouse.click(300, 600);
  await page.getByTestId("sound-toggle").click();
  await expect(page.getByTestId("sound-toggle")).toBeFocused();
  await page.clock.runFor(3000);
  await expectControls(page, false);
  await expect(page.getByTestId("sound-toggle")).not.toBeFocused();
});

test("keeps the controls with the form of the timer open", async ({ page }) => {
  await page.goto("./");
  await enter(page);
  await page.getByTestId("timer-settings").click();
  await page.getByRole("radiogroup").hover();
  await page.evaluate(() => document.activeElement.blur());
  await page.clock.runFor(10000);
  await expectControls(page, true);
});

test("keeps the controls until the notice of a link is answered", async ({
  page
}) => {
  await page.goto("./?title=Algorithms");
  await enter(page);
  await page.clock.runFor(10000);
  await expectControls(page, true);
  await page.getByRole("button", { name: "Close" }).click();
  await page.clock.runFor(3000);
  await expectControls(page, false);

  await page.mouse.move(300, 300);
  await denyCopy(page);
  await page.getByTestId("share").click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.clock.runFor(10000);
  await expectControls(page, true);
});

test("the settings hide nothing, and the start screen hides again", async ({
  page
}) => {
  await page.goto("./");
  await enter(page);
  await openConfig(page);
  await page.clock.runFor(10000);
  await expectControls(page, true);
  await openHome(page);
  await expect(button(page)).toHaveAttribute("aria-pressed", "true");
  await page.clock.runFor(3000);
  await expectControls(page, false);
});

test("stays as it is when the browser refuses", async ({ page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error));
  await page.goto("./");
  await page.evaluate(() => {
    document.documentElement.requestFullscreen = () =>
      Promise.reject(new TypeError("Denied"));
  });
  await button(page).click();
  await page.clock.runFor(5000);
  await expect(button(page)).toHaveAttribute("aria-pressed", "false");
  await expectControls(page, true);
  expect(errors).toEqual([]);
});

for (const value of [false, undefined]) {
  test(`has no button when fullscreenEnabled is ${value}`, async ({ page }) => {
    await page.addInitScript(enabled => {
      Object.defineProperty(document, "fullscreenEnabled", { value: enabled });
    }, value);
    await page.goto("./");
    await expect(page.getByTestId("share")).toBeVisible();
    await expect(button(page)).toHaveCount(0);
  });
}

test.describe("with the player window", () => {
  test.use({ storageState: savedConfig({ song: VIDEO, showPlayer: true }) });

  test("keeps the video and hides its handles", async ({ page }) => {
    await page.goto("./");
    await enter(page);
    await page.getByRole("button", { name: /^Move player/ }).hover();
    await page.clock.runFor(3000);
    await expectControls(page, false);
    await expect(page.locator("iframe")).toBeVisible();
  });
});

test.describe("in the first visit", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("keeps the controls during the tour", async ({ page }) => {
    await page.goto("./");
    await enter(page);
    await page.clock.runFor(2000);
    await page.mouse.move(300, 300);
    await page.clock.runFor(1000);
    await expect(page.getByRole("dialog", { name: "Tour" })).toBeVisible();
    await page.clock.runFor(10000);
    await expectControls(page, true);
    // Not Esc, which in Firefox leaves the full screen and does not reach the page.
    await page.getByRole("button", { name: "Skip" }).click();
    await page.mouse.click(300, 300);
    await page.clock.runFor(3000);
    await expectControls(page, false);
  });
});

test.describe("on a touch screen of 360px", () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 360, height: 640 }
  });

  test("the tap that shows the controls presses nothing", async ({
    page,
    browserName
  }) => {
    test.skip(
      browserName === "webkit",
      "A phone with WebKit has no full screen"
    );
    await page.goto("./");
    const sound = page.getByTestId("sound-toggle");
    await button(page).tap();
    await expect(button(page)).toHaveAttribute("aria-pressed", "true");
    await page.clock.runFor(3000);
    await expectControls(page, false);

    const { x, y } = await sound.boundingBox();
    await page.touchscreen.tap(x + 22, y + 22);
    await expectControls(page, true);
    await expect(sound).toHaveAttribute("aria-pressed", "false");
    await page.touchscreen.tap(x + 22, y + 22);
    await expect(sound).toHaveAttribute("aria-pressed", "true");
  });
});
