import {
  expect,
  expectKnownBug,
  openConfig,
  openHome,
  pressOnVolume,
  saveSong,
  test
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
  const VIDEO = "https://www.youtube.com/watch?v=aaaaaaaaaaa";
  const OTHER_VIDEO = "https://www.youtube.com/watch?v=bbbbbbbbbbb";
  const PLAYLIST = "https://www.youtube.com/playlist?list=PLaaaaaaaaaa";

  const apiScripts = page => page.locator('script[src$="/iframe_api"]');
  const restoreDefaults = page =>
    page.getByText("Defaults", { exact: true }).click();
  const expectPlayers = (page, count) =>
    expect
      .poll(() => page.evaluate(() => window.YT && window.YT.players.size))
      .toBe(count);

  // Holds the API script until the returned function is called.
  async function holdApi(page) {
    let release;
    const released = new Promise(resolve => (release = resolve));
    await page.route("**/iframe_api", async route => {
      await released;
      await route.fallback();
    });
    return release;
  }

  test("plays the saved song under the sound controls", async ({ page }) => {
    const player = page.locator("iframe");

    await page.goto("./");
    await saveSong(page, VIDEO);
    await openHome(page);
    await expect(player).toHaveAttribute(
      "src",
      /^https:\/\/www\.youtube-nocookie\.com\/embed\/aaaaaaaaaaa\b/
    );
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
    await saveSong(page, PLAYLIST);
    await expect(page.locator("iframe")).toHaveAttribute(
      "src",
      /[?&]list=PLaaaaaaaaaa/
    );
  });

  test("repeats a video and advances a playlist", async ({ page }) => {
    const player = page.locator("iframe");

    await page.goto("./");
    await saveSong(page, VIDEO);
    await toggleSound(page);
    await expect(player).toHaveAttribute("data-state", "playing");
    await player.dispatchEvent("ended");
    await expect(player).toHaveAttribute("data-state", "playing");
    await expect(player).toHaveAttribute("data-index", "0");

    await openHome(page);
    await saveSong(page, PLAYLIST);
    await expect(player).toHaveAttribute("src", /[?&]list=/);
    await player.dispatchEvent("ended");
    await expect(player).toHaveAttribute("data-state", "playing");
    await expect(player).toHaveAttribute("data-index", "1");
  });

  test("destroys the player when the song changes or is removed", async ({
    page
  }) => {
    const player = page.locator("iframe");

    await page.goto("./");
    await expect(page.locator("audio")).toHaveCount(1);
    await expect(apiScripts(page)).toHaveCount(0);

    await saveSong(page, VIDEO);
    await expect(player).toHaveAttribute("src", /\/embed\/aaaaaaaaaaa\b/);
    await openHome(page);
    await saveSong(page, OTHER_VIDEO);
    await expect(player).toHaveAttribute("src", /\/embed\/bbbbbbbbbbb\b/);
    await expect(player).toHaveAttribute("data-volume", "75");
    await expectPlayers(page, 1);

    await restoreDefaults(page);
    await expect(player).toHaveCount(0);
    await expectPlayers(page, 0);

    await openHome(page);
    await saveSong(page, VIDEO);
    await expect(player).toHaveAttribute("src", /\/embed\/aaaaaaaaaaa\b/);
    await expectPlayers(page, 1);
    await expect(apiScripts(page)).toHaveCount(1);
  });

  test("creates only the last player when the API is slow", async ({
    page
  }) => {
    const player = page.locator("iframe");
    const releaseApi = await holdApi(page);

    await page.goto("./");
    await saveSong(page, VIDEO);
    await openHome(page);
    await saveSong(page, OTHER_VIDEO);
    await toggleSound(page);
    releaseApi();

    await expect(player).toHaveAttribute("src", /\/embed\/bbbbbbbbbbb\b/);
    await expect(player).toHaveAttribute("data-state", "playing");
    await expect(player).toHaveAttribute("data-muted", "false");
    await expectPlayers(page, 1);
  });

  test("creates no player when the song is removed before the API loads", async ({
    page
  }) => {
    const releaseApi = await holdApi(page);

    await page.goto("./");
    await saveSong(page, VIDEO);
    await restoreDefaults(page);
    await expect(page.locator("audio")).toHaveCount(1);
    releaseApi();

    await expectPlayers(page, 0);
    await expect(page.locator("iframe")).toHaveCount(0);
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
