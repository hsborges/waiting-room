import {
  test,
  expect,
  expectKnownBug,
  openConfig,
  openHome,
  pressOnVolume,
  saveSong
} from "./fixtures";

const toggleSound = page => page.getByTestId("sound-toggle").click();

const expectAudible = (page, audible, expectation = expect) =>
  expectation
    .poll(() =>
      page
        .locator("audio")
        .evaluate(
          ({ paused, muted, volume }) => !paused && !muted && volume > 0
        )
    )
    .toBe(audible);

test("turns the sound on and off", async ({ page }) => {
  await page.goto("./");
  await expectAudible(page, false);
  await toggleSound(page);
  await expectAudible(page, true);
  await toggleSound(page);
  await expectAudible(page, false);
});

test("changes the volume and keeps it between screens", async ({ page }) => {
  const audio = page.locator("audio");

  await page.goto("./");
  await toggleSound(page);
  await pressOnVolume(page, "ArrowLeft", 5);
  await expect(audio).toHaveJSProperty("volume", 0.7);
  await pressOnVolume(page, "ArrowRight", 2);
  await expect(audio).toHaveJSProperty("volume", 0.72);

  await openConfig(page);
  await expect(page.getByText("Options")).toBeVisible();
  await expectAudible(page, true);
  await pressOnVolume(page, "ArrowLeft");
  await expect(audio).toHaveJSProperty("volume", 0.71);
});

test("silences the sound when the volume reaches zero", async ({ page }) => {
  await page.goto("./");
  await toggleSound(page);
  await expectAudible(page, true);
  await pressOnVolume(page, "Home");
  await expectAudible(page, false);
});

test("starts the audio at the volume of the slider", async ({ page }) => {
  await page.goto("./");
  await toggleSound(page);
  await expectAudible(page, true);

  test.fail(true, "#32: the audio starts at 100%");
  await expectKnownBug(page.locator("audio")).toHaveJSProperty("volume", 0.75);
});

test("silences with one click after changing screens", async ({ page }) => {
  await page.goto("./");
  await toggleSound(page);
  await openConfig(page);
  await expect(page.getByText("Options")).toBeVisible();
  await expectAudible(page, true);
  await toggleSound(page);

  test.fail(true, "#31: the first click has no effect");
  await expectAudible(page, false, expectKnownBug);
});

test("turns the sound back on with one click after volume zero", async ({
  page
}) => {
  await page.goto("./");
  await toggleSound(page);
  await pressOnVolume(page, "Home");
  await expectAudible(page, false);
  await toggleSound(page);

  test.fail(true, "#31: the first click has no effect");
  await expectAudible(page, true, expectKnownBug);
});

test.describe("YouTube", () => {
  test("plays the saved song under the sound controls", async ({ page }) => {
    const player = page.locator("iframe");

    await page.goto("./");
    await saveSong(page, "https://www.youtube.com/watch?v=aaaaaaaaaaa");
    await openHome(page);
    await expect(player).toHaveAttribute("src", /\/embed\/aaaaaaaaaaa\b/);
    await expect(player).toBeHidden();
    await expect(player).toHaveAttribute("data-volume", "75");
    await expect(player).toHaveAttribute("data-state", "cued");
    await expect(page.locator("audio")).toHaveCount(0);

    await toggleSound(page);
    await expect(player).toHaveAttribute("data-state", "playing");
    await expect(player).toHaveAttribute("data-muted", "false");
    await pressOnVolume(page, "ArrowLeft", 5);
    await expect(player).toHaveAttribute("data-volume", "70");
    await toggleSound(page);
    await expect(player).toHaveAttribute("data-muted", "true");
  });

  test("accepts a playlist link", async ({ page }) => {
    await page.goto("./");
    await saveSong(page, "https://www.youtube.com/playlist?list=PLaaaaaaaaaa");
    await expect(page.locator("iframe")).toHaveAttribute(
      "src",
      /[?&]list=PLaaaaaaaaaa/
    );
  });

  for (const song of [
    "https://youtu.be/aaaaaaaaaaa",
    "https://www.youtube.com/shorts/aaaaaaaaaaa",
    "https://www.youtube.com/embed/aaaaaaaaaaa",
    "https://www.youtube.com/live/aaaaaaaaaaa"
  ]) {
    test(`accepts ${song}`, async ({ page }) => {
      await page.goto("./");
      await saveSong(page, song);
      await expect(page.locator("iframe")).toHaveAttribute("src", /\/embed\//);

      test.fail(true, "#33: only ?v= is read");
      await expectKnownBug(page.locator("iframe")).toHaveAttribute(
        "src",
        /\/embed\/aaaaaaaaaaa\b/
      );
    });
  }
});
