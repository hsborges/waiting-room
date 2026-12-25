import { THEMES } from "../../src/themes";
import {
  axeViolations,
  denyCopy,
  expect,
  openConfig,
  openHome,
  simulateUpdate,
  test
} from "./fixtures";

const withTheme = theme => ({
  cookies: [],
  origins: [
    {
      origin: "http://localhost",
      localStorage: [
        { name: "waiting-room", value: JSON.stringify({ config: { theme } }) }
      ]
    }
  ]
});
const button = (page, name) => page.getByRole("button", { name, exact: true });
const background = page =>
  page.locator("#app").evaluate(app => {
    const { backgroundColor, backgroundImage } = getComputedStyle(app);
    return `${backgroundColor} ${backgroundImage}`;
  });

// WCAG 2 contrast between two [red, green, blue].
function contrast(...colors) {
  const [dark, light] = colors
    .map(color => {
      const [r, g, b] = color.map(value => {
        const channel = value / 255;
        return channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    })
    .sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

// The colors that the background really shows, from a screenshot without the rest.
async function backgroundPixels(page) {
  await page.locator("#app").evaluate(app => {
    for (const child of app.children) child.style.display = "none";
  });
  // To take it, Playwright adds an empty style to the page, only in WebKit.
  if (page.context().browser().browserType().name() === "webkit") {
    await page.evaluate(() =>
      window.addEventListener(
        "securitypolicyviolation",
        event => event.stopPropagation(),
        true
      )
    );
  }
  const png = (await page.screenshot()).toString("base64");
  return page.evaluate(async base64 => {
    const image = await createImageBitmap(
      new Blob([Uint8Array.from(atob(base64), char => char.charCodeAt(0))])
    );
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, image.width, image.height);
    const colors = new Set();
    for (let i = 0; i < data.length; i += 4) {
      colors.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
    }
    return [...colors].map(rgb => [rgb >> 16, (rgb >> 8) & 255, rgb & 255]);
  }, png);
}

const token = (page, name) =>
  page.evaluate(variable => {
    const probe = document.createElement("i");
    probe.style.color = `var(--color-${variable})`;
    document.body.append(probe);
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color.match(/\d+/g).slice(0, 3).map(Number);
  }, name);

// The contrast at the worst point of a background, and that point.
function worst(color, pixels) {
  return pixels
    .map(pixel => ({ pixel, ratio: contrast(color, pixel) }))
    .reduce((a, b) => (a.ratio < b.ratio ? a : b));
}

for (const theme of THEMES) {
  test.describe(`the theme ${theme}`, () => {
    test.use({
      storageState: withTheme(theme),
      contextOptions: { reducedMotion: "reduce" }
    });

    // The first is the size of the image, without a reduction to soften it.
    for (const [width, height] of [
      [1440, 900],
      [360, 720]
    ]) {
      test(`has the contrast of DESIGN.md in ${width}x${height}`, async ({
        page
      }) => {
        await page.setViewportSize({ width, height });
        await page.goto("./missing");
        await expect(page.getByRole("heading")).toBeVisible();
        const pixels = await backgroundPixels(page);
        // Also when the image does not load.
        pixels.push(await token(page, "background"));

        for (const [name, minimum] of [
          ["on-background", 7],
          ["focus", 3],
          ["primary", 3],
          ["primary-hover", 3]
        ]) {
          const { ratio, pixel } = worst(await token(page, name), pixels);
          expect(ratio, `${name} over ${pixel}`).toBeGreaterThanOrEqual(
            minimum
          );
        }
        for (const [front, back, minimum] of [
          ["on-primary", "primary", 4.5],
          ["on-primary", "primary-hover", 4.5],
          ["on-primary", "primary-disabled", 4.5],
          ["on-secondary", "secondary", 4.5],
          ["on-secondary", "secondary-hover", 4.5],
          ["on-secondary-container", "secondary-container", 4.5],
          ["on-secondary-container", "secondary-container-hover", 4.5],
          ["on-surface", "surface", 4.5],
          ["on-surface-variant", "surface", 4.5],
          ["on-background", "outline", 3],
          ["error", "surface", 3],
          ["focus-on-surface", "surface", 3]
        ]) {
          expect(
            contrast(await token(page, front), await token(page, back)),
            `${front} over ${back}`
          ).toBeGreaterThanOrEqual(minimum);
        }
      });
    }

    test("has no violations", async ({ page }) => {
      await page.clock.install();
      await page.goto("./missing");
      await expect(page.getByRole("heading")).toBeVisible();
      const { pixel } = worst([255, 255, 255], await backgroundPixels(page));
      // axe does not measure text over an image: the worst color replaces it.
      const check = async () => {
        await page.locator("#app").evaluate((app, color) => {
          app.style.background = `rgb(${color})`;
        }, pixel);
        expect(await axeViolations(page)).toEqual([]);
      };

      // With every message that a screen may have.
      await simulateUpdate(page);
      await page.route("https://www.youtube.com/iframe_api", route =>
        route.abort()
      );
      await page.goto("./?song=youtu.be/aaaaaaaaaaa&startsAt=invalid");
      await expect(button(page, "Close")).toBeVisible();
      await expect(page.getByText("YouTube is not available")).toBeVisible();
      await denyCopy(page);
      await button(page, "Share").click();
      await expect(page.getByText("Could not copy")).toBeVisible();
      await check();
      await page.clock.runFor(3000);
      await expect(button(page, "Next")).toBeVisible();
      await check();
      await page.keyboard.press("Escape");
      await openConfig(page);
      await expect(page.getByLabel("Theme")).toHaveValue(theme);
      await expect(button(page, "Update")).toBeVisible();
      await expect(page.getByText("YouTube is not available")).toBeVisible();
      await check();
    });

    test("is there before the app starts", async ({ page }) => {
      await page.goto("./");
      await expect(page.getByRole("heading")).toBeVisible();
      const expected = await background(page);
      const [r, g, b] = await token(page, "background");
      const color = `rgb(${r}, ${g}, ${b})`;
      await expect(page.locator("body")).toHaveCSS("background-color", color);
      // The bar of the installed app.
      const bar = page.locator('meta[name="theme-color"]');
      await expect(bar).toHaveAttribute("content", color);

      await page.route("**/*.js", route => route.abort());
      await page.reload();
      await expect(page.locator("#app")).toBeEmpty();
      expect(await background(page)).toBe(expected);
    });
  });
}

// Also the bar of the installed app, which has the color of the background.
async function expectTheme(page, theme) {
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  const [r, g, b] = await token(page, "background");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    "content",
    `rgb(${r}, ${g}, ${b})`
  );
}

for (const url of ["./config", "./?title=Algorithms"]) {
  test.describe(`the preview from ${url}`, () => {
    test.use({ storageState: withTheme("ocean") });

    test("changes the screen, and nothing else", async ({ page }) => {
      const storage = () =>
        page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
      const theme = page.getByLabel("Theme");
      const open = async () => {
        await page.goto(url);
        if (url !== "./config") await openConfig(page);
        await expectTheme(page, "ocean");
      };
      await open();
      const before = await storage();
      await theme.selectOption("Forest");
      await expectTheme(page, "forest");
      await theme.selectOption("Weave");
      await expectTheme(page, "weave");
      expect(await storage()).toBe(before);

      // Every way out without a Save.
      await openHome(page);
      await button(page, "Discard").click();
      await expect(page).toHaveURL(/\/waiting-room\/$/);
      await expectTheme(page, "ocean");
      await openConfig(page);
      await theme.selectOption("Forest");
      await page.goBack();
      await button(page, "Discard").click();
      await expectTheme(page, "ocean");
      await openConfig(page);
      await theme.selectOption("Forest");
      page.once("dialog", dialog => dialog.accept());
      await page.reload();
      await expectTheme(page, "ocean");
      expect(await storage()).toBe(before);

      await theme.selectOption("Forest");
      await openHome(page);
      await button(page, "Keep editing").click();
      await expectTheme(page, "forest");
      await button(page, "Defaults").click();
      await expectTheme(page, "weave");
      await button(page, "Undo").click();
      await expectTheme(page, "forest");
      await expect(theme).toHaveValue("forest");

      await openHome(page);
      await page.getByRole("dialog").getByText("Save", { exact: true }).click();
      await expectTheme(page, "forest");
      await page.reload();
      await expectTheme(page, "forest");
    });
  });
}

test("stays with a Save after a reload", async ({ page }) => {
  await page.goto("./config");
  const initial = await background(page);
  await page.getByLabel("Theme").selectOption("Forest");
  await button(page, "Save").click();
  const forest = await background(page);
  expect(forest).not.toBe(initial);

  await page.reload();
  await expect(page.getByLabel("Theme")).toHaveValue("forest");
  expect(await background(page)).toBe(forest);
  await openHome(page);
  expect(await background(page)).toBe(forest);

  await openConfig(page);
  await button(page, "Defaults").click();
  await expect(page.getByLabel("Theme")).toHaveValue(THEMES[0]);
  expect(await background(page)).toBe(initial);
});

test("each theme has its own background", async ({ page }) => {
  await page.goto("./");
  const backgrounds = new Set();
  for (const theme of THEMES) {
    await page.evaluate(id => {
      document.documentElement.dataset.theme = id;
    }, theme);
    backgrounds.add(await background(page));
  }
  expect(backgrounds.size).toBe(THEMES.length);
});

test("an opened link keeps the theme, which the tab can change", async ({
  page
}) => {
  await page.goto("./config");
  await page.getByLabel("Theme").selectOption("Ocean");
  await button(page, "Save").click();
  const ocean = await background(page);

  await page.goto("./?title=Algorithms");
  await expect(page.getByRole("heading")).toHaveText("Algorithms");
  expect(await background(page)).toBe(ocean);

  // In this tab only, as the rest of the room of a link.
  await openConfig(page);
  await button(page, "Defaults").click();
  const initial = await background(page);
  expect(initial).not.toBe(ocean);
  await page.route("**/*.js", route => route.abort());
  await page.reload();
  expect(await background(page)).toBe(initial);
});

test.describe("with an unknown theme saved", () => {
  test.use({ storageState: withTheme('x"] unknown') });

  test("uses the default one, also before the app starts", async ({ page }) => {
    await page.goto("./config");
    await expect(page.getByLabel("Theme")).toHaveValue(THEMES[0]);
    const started = await background(page);
    expect(started).toContain("background-dark");
    await page.route("**/*.js", route => route.abort());
    await page.reload();
    expect(await background(page)).toBe(started);
  });
});
