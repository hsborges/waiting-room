import {
  axeViolations,
  denyCopy,
  expect,
  savedConfig,
  saveSong,
  setTimer,
  simulateUpdate,
  test
} from "./fixtures";

const VIDEO = "https://youtu.be/aaaaaaaaaaa";
const button = (page, name) => page.getByRole("button", { name, exact: true });

// axe does not measure text over an image. A flat color replaces it: its lightest
// pixel (DESIGN.md), darkened only if the page still has the scrim.
async function violations(page) {
  await page.locator("#app").evaluate(app => {
    app.style.background = "";
    const { backgroundImage } = getComputedStyle(app);
    const scrim = backgroundImage.includes("rgba(0, 0, 0, 0.3)");
    app.style.background = scrim ? "rgb(84 87 93)" : "rgb(120 124 133)";
  });
  return axeViolations(page);
}

// The slider draws the ring on its handle, and a field on the box around it.
const hasFocusRing = page =>
  page.evaluate(() => {
    const focused = document.activeElement;
    return (
      focused.matches(".slider:focus-visible") ||
      [focused, focused.parentElement].some(element => {
        const { outlineStyle, outlineWidth } = getComputedStyle(element);
        return outlineStyle === "solid" && outlineWidth === "2px";
      })
    );
  });

// Reaches the control as a keyboard user does, with a visible focus on the way.
async function tabTo(page, locator) {
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press("Tab");
    if (await locator.evaluate(element => element === document.activeElement)) {
      expect(await hasFocusRing(page)).toBe(true);
      return;
    }
  }
  throw new Error(`Tab does not reach ${locator}`);
}

test.use({ contextOptions: { reducedMotion: "reduce" } });

for (const width of [1280, 360]) {
  test.describe(`has no violations in ${width}px`, () => {
    test.use({ viewport: { width, height: 720 } });

    test("on the start screen", async ({ page }) => {
      await page.goto("./");
      await expect(page.getByText("Starting soon")).toBeVisible();
      expect(await violations(page)).toEqual([]);

      await page.getByTestId("sound-toggle").click();
      await setTimer(page, "05", "00");
      await page.getByRole("timer").hover();
      expect(await violations(page)).toEqual([]);
    });

    test("on the timer form", async ({ page }) => {
      await page.goto("./");
      await page.getByTestId("sound-toggle").click();
      await setTimer(page, "05", "00");
      await page.getByTestId("timer-settings").click();
      expect(await violations(page)).toEqual([]);
      await page.getByLabel("Hours").fill("26");
      await page.getByTestId("timer-confirm").click();
      await expect(page.getByRole("alert")).toBeVisible();
      expect(await violations(page)).toEqual([]);
      await page.getByLabel("Start time").check();
      expect(await violations(page)).toEqual([]);
    });

    test("on the ended timer", async ({ page }) => {
      await page.goto("./");
      await page.getByTestId("sound-toggle").click();
      await setTimer(page, "00", "01");
      await expect(page.getByText("Starting now")).toBeVisible();
      await page.getByText("Starting now").hover();
      expect(await violations(page)).toEqual([]);
    });

    test("on the notice of a link", async ({ page }) => {
      await page.goto("./?title=Algorithms&song=invalid");
      await expect(button(page, "Save")).toBeVisible();
      expect(await violations(page)).toEqual([]);
    });

    test("on the link that could not be copied", async ({ page }) => {
      await page.goto("./");
      await denyCopy(page);
      await tabTo(page, button(page, "Share"));
      await page.keyboard.press("Enter");
      await expect(page.getByRole("alert")).toBeVisible();
      expect(await violations(page)).toEqual([]);
      await tabTo(page, button(page, "Close"));
      await page.keyboard.press("Enter");
      await expect(page.getByRole("alert")).toHaveCount(0);
      await expect(button(page, "Share")).toBeFocused();
    });

    test("on the settings", async ({ page }) => {
      await page.goto("./config");
      await expect(page.getByLabel("Song")).toBeVisible();
      expect(await violations(page)).toEqual([]);
      await page.getByLabel("Song").fill("invalid");
      await button(page, "Save").click();
      await expect(page.getByRole("alert")).toBeVisible();
      expect(await violations(page)).toEqual([]);
      await page.getByLabel("Song").fill("");
      await button(page, "Save").click();
      await expect(button(page, "Saved")).toBeVisible();
      expect(await violations(page)).toEqual([]);
    });

    test("on an unknown page", async ({ page }) => {
      await page.goto("./missing");
      await expect(page.getByRole("heading")).toBeVisible();
      expect(await violations(page)).toEqual([]);
    });

    test("on the player window", async ({ page }) => {
      await page.goto("./config");
      await page.getByLabel("Song").fill(VIDEO);
      await page.getByLabel("Show player").check();
      await button(page, "Save").click();
      await page.locator("iframe").hover();
      expect(await violations(page)).toEqual([]);
    });

    test("on the notice that YouTube is not available", async ({ page }) => {
      await page.route("https://www.youtube.com/iframe_api", route =>
        route.abort()
      );
      await page.goto("./");
      await saveSong(page, VIDEO);
      await expect(page.getByText("YouTube is not available")).toBeVisible();
      expect(await violations(page)).toEqual([]);
    });

    test("on the settings with a new version", async ({ page }) => {
      await simulateUpdate(page);
      await page.goto("./config");
      await expect(button(page, "Update")).toBeVisible();
      expect(await violations(page)).toEqual([]);
      await tabTo(page, button(page, "Update"));
    });

    test.describe("in the first visit", () => {
      test.use({ storageState: { cookies: [], origins: [] } });

      test("on the tour", async ({ page }) => {
        await page.clock.install();
        await page.goto("./");
        await page.clock.runFor(3000);
        for (const next of ["Next", "Next", "Close"]) {
          await expect(button(page, next)).toBeVisible();
          expect(await violations(page)).toEqual([]);
          await button(page, next).click();
        }
      });
    });
  });
}

test("the check fails on deliberate violations", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByText("Starting soon")).toBeVisible();
  await page.getByTestId("sound-toggle").evaluate(element => {
    element.removeAttribute("aria-label");
  });
  await page.locator("footer").evaluate(element => {
    element.style.color = "#8e9196";
  });
  const found = (await violations(page)).join("\n");
  expect(found).toContain("button-name");
  expect(found).toContain("color-contrast");
});

test("the start screen works with the keyboard alone", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-01T12:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T12:00:01Z"));
  await page.goto("./");
  const timer = page.getByRole("timer");
  const settings = button(page, "Set timer");
  const status = page.locator(".timer").getByRole("status");

  await tabTo(page, button(page, "Sound"));
  await page.keyboard.press("Space");
  await expect(button(page, "Sound")).toHaveAttribute("aria-pressed", "true");
  await tabTo(page, page.getByRole("slider", { name: "Volume" }));
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("audio")).toHaveJSProperty("volume", 0.74);

  await tabTo(page, page.getByRole("textbox", { name: "Title", exact: true }));
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("Algorithms");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading")).toHaveText("Algorithms");

  await tabTo(page, settings);
  await page.keyboard.press("Enter");
  await page.keyboard.type("1");
  await page.keyboard.press("Enter");
  await expect(timer).toHaveText("01:00");
  await expect(settings).toBeFocused();

  // Only what matters is announced, not every second.
  await expect(status).toHaveText("Timer started");
  await page.clock.runFor(10500);
  await expect(timer).toHaveText("00:50");
  await expect(status).toHaveText("Timer started");

  // Esc keeps the timer that was counting.
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Minutes")).toBeFocused();
  await page.keyboard.type("9");
  await page.keyboard.press("Escape");
  await expect(timer).toHaveText("00:50");
  await expect(settings).toBeFocused();

  await tabTo(page, button(page, "Pause timer"));
  await expect(page.locator(".controls")).toHaveCSS("opacity", "1");
  await page.keyboard.press("Space");
  await expect(button(page, "Resume timer")).toBeFocused();
  await page.clock.runFor(5000);
  await expect(timer).toHaveText("00:50");
  await page.keyboard.press("Space");
  await page.clock.runFor(51000);
  await expect(status).toHaveText("Starting now");
  await expect(settings).toBeFocused();

  await page.keyboard.press("Enter");
  await tabTo(page, button(page, "5 min"));
  await page.keyboard.press("Enter");
  await expect(timer).toHaveText("05:00");
  await expect(settings).toBeFocused();
});

test("the volume at zero gives the focus to the sound button", async ({
  page
}) => {
  await page.goto("./");
  const sound = button(page, "Sound");
  const slider = page.getByRole("slider", { name: "Volume" });

  await tabTo(page, sound);
  await page.keyboard.press("Space");
  await tabTo(page, slider);
  await page.keyboard.press("Home");
  await expect(slider).toBeHidden();
  await expect(sound).toBeFocused();
  expect(await hasFocusRing(page)).toBe(true);
  await page.keyboard.press("Space");
  await tabTo(page, slider);
  await expect(slider).toHaveValue("75");

  // With the mouse, the focus moves without showing a ring.
  await page.mouse.click(300, 600);
  await sound.hover();
  const { x, y, width, height } = await slider.boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x - 20, y + height / 2, { steps: 5 });
  await page.mouse.up();
  await expect(slider).toBeHidden();
  await expect(sound).toBeFocused();
  expect(await hasFocusRing(page)).toBe(false);
});

test("the settings work with the keyboard alone", async ({ page }) => {
  await page.goto("./");
  await tabTo(page, page.getByRole("link", { name: "Options" }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Options" })).toBeVisible();
  await expect(page.getByRole("main")).toBeFocused();

  await tabTo(page, page.getByLabel("Theme"));
  await page.keyboard.type("Ocean");
  await expect(page.getByLabel("Theme")).toHaveValue("ocean");
  await tabTo(page, page.getByLabel("Title", { exact: true }));
  await page.keyboard.type("Algorithms");
  await tabTo(page, page.getByLabel("Song"));
  await page.keyboard.type(VIDEO);
  await tabTo(page, page.getByLabel("Show player"));
  await page.keyboard.press("Space");
  await tabTo(page, button(page, "Save"));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("Settings saved.");
  await expect(page.locator("iframe")).toBeVisible();
  await tabTo(page, button(page, "Copy link"));

  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(button(page, "Defaults")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText(/^Defaults restored\./);
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(button(page, "Undo")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText(/^Previous options/);
  await expect(page.locator("iframe")).toBeVisible();
  await expect(button(page, "Defaults")).toBeFocused();
  await page.keyboard.press("Enter");

  await page.reload();
  await tabTo(page, page.getByRole("link", { name: "Home" }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Meeting" })).toBeVisible();
  await expect(page.getByRole("main")).toBeFocused();

  await tabTo(page, page.getByRole("link", { name: "Options" }));
  await page.keyboard.press("Enter");
  await tabTo(page, page.getByLabel("Language"));
  await page.keyboard.type("P");
  await expect(page.getByRole("heading", { name: "Opções" })).toBeVisible();
});

for (const name of ["Save", "Close"]) {
  test(`${name} on the notice of a link gives the focus back`, async ({
    page
  }) => {
    await page.goto("./?title=Algorithms");
    await tabTo(page, button(page, name));
    await page.keyboard.press("Enter");
    await expect(page.locator(".link-notice")).toHaveCount(0);
    await expect(page.getByRole("main")).toBeFocused();
  });
}

test.describe("with the player window", () => {
  test.use({ storageState: savedConfig({ song: VIDEO, showPlayer: true }) });

  test("moves, resizes and hides it with the keyboard", async ({ page }) => {
    await page.goto("./");
    const player = page.locator("iframe");
    const { x, y, width } = await player.boundingBox();

    await tabTo(page, page.getByRole("button", { name: /^Move player/ }));
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowRight");
    await expect
      .poll(() => player.boundingBox())
      .toMatchObject({ x: x + 20, y: y - 20, width });

    await tabTo(page, page.getByRole("button", { name: /^Resize player/ }));
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowLeft");
    await expect
      .poll(() => player.boundingBox())
      .toMatchObject({ x: x + 20, y: y - 20, width: width + 20 });

    await tabTo(page, page.getByRole("link", { name: "Options" }));
    await page.keyboard.press("Enter");
    await tabTo(page, page.getByLabel("Show player"));
    await page.keyboard.press("Space");
    await tabTo(page, button(page, "Save"));
    await page.keyboard.press("Enter");
    await expect(player).toBeHidden();
  });
});

test.describe("in the first visit", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("the tour gives the focus back", async ({ page }) => {
    await page.clock.install();
    await page.goto("./");
    await tabTo(page, button(page, "Sound"));
    await page.clock.runFor(3000);
    await expect(page.getByRole("dialog", { name: "Tour" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(button(page, "Sound")).toBeFocused();
  });
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("shows the controls that appear on hover", async ({ page }) => {
    await page.goto("./");
    await saveSong(page, VIDEO);
    await page.getByLabel("Show player").check();
    await button(page, "Saved").click();
    await page.getByRole("link", { name: "Home" }).click();
    await setTimer(page, "05", "00");
    await page.getByRole("heading").tap();
    await expect(page.locator(".controls")).toHaveCSS("opacity", "1");
    for (const name of [/^Move player/, /^Resize player/]) {
      await expect(page.getByRole("button", { name })).toHaveCSS(
        "opacity",
        "1"
      );
    }
  });
});

test("does not animate for who prefers reduced motion", async ({ page }) => {
  await page.goto("./");
  await setTimer(page, "05", "00");
  await page.getByTestId("sound-toggle").click();
  await page.getByRole("timer").hover();
  await expect(page.locator(".controls")).toHaveCSS(
    "transition-duration",
    "0s"
  );
  await expect(page.getByLabel("Volume")).toHaveCSS(
    "transition-duration",
    "0s"
  );
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});
