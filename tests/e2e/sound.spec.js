import {
  expect,
  expectVolume,
  openConfig,
  openHome,
  pressOnVolume,
  savedConfig,
  saveSong,
  test
} from "./fixtures";

const toggleSound = page => page.getByTestId("sound-toggle").click();

const expectAudible = (page, audible) =>
  expect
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

test("downloads the audio only when the sound is turned on", async ({
  page,
  browserName
}) => {
  test.skip(
    browserName === "webkit",
    'This WebKit requests any audio, even with preload="none"'
  );
  const requests = [];
  page.on("request", request => {
    if (request.url().endsWith(".mp3")) requests.push(request.url());
  });

  await page.goto("./");
  await openConfig(page);
  await openHome(page);
  await page.waitForLoadState("networkidle");
  expect(requests).toEqual([]);

  await toggleSound(page);
  await expectAudible(page, true);
  expect(requests).not.toEqual([]);
});

test("changes the volume and keeps it between screens", async ({ page }) => {
  await page.goto("./");
  await toggleSound(page);
  await pressOnVolume(page, "ArrowLeft", 5);
  await expectVolume(page, 0.7);
  await pressOnVolume(page, "ArrowRight", 2);
  await expectVolume(page, 0.72);

  await openConfig(page);
  await expect(page.getByText("Options")).toBeVisible();
  await expectAudible(page, true);
  await pressOnVolume(page, "ArrowLeft");
  await expectVolume(page, 0.71);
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
  await expect(page.locator("audio")).toHaveJSProperty("volume", 0.75);
});

test("silences with one click after changing screens", async ({ page }) => {
  await page.goto("./");
  await toggleSound(page);
  await openConfig(page);
  await expect(page.getByText("Options")).toBeVisible();
  await expectAudible(page, true);
  await toggleSound(page);
  await expectAudible(page, false);

  await openHome(page);
  await toggleSound(page);
  await expectAudible(page, true);
});

test("turns the sound back on with one click after volume zero", async ({
  page
}) => {
  await page.goto("./");
  await toggleSound(page);
  // In steps, like a drag: the last volume before zero is almost inaudible.
  await pressOnVolume(page, "PageDown", 8);
  await expectAudible(page, false);
  await expect(page.getByLabel("Volume")).toBeHidden();
  await toggleSound(page);
  await expectAudible(page, true);
  await expect(page.locator("audio")).toHaveJSProperty("volume", 0.75);
  await expect(page.getByLabel("Volume")).toHaveValue("75");
});

test("turns the sound back on in another screen after volume zero", async ({
  page
}) => {
  await page.goto("./");
  await toggleSound(page);
  await pressOnVolume(page, "Home");
  await openConfig(page);
  await expect(page.getByText("Options")).toBeVisible();
  await toggleSound(page);
  await expectAudible(page, true);
});

test.describe("YouTube", () => {
  const VIDEO = "https://www.youtube.com/watch?v=aaaaaaaaaaa";
  const OTHER_VIDEO = "https://www.youtube.com/watch?v=bbbbbbbbbbb";
  const PLAYLIST = "https://www.youtube.com/playlist?list=PLaaaaaaaaaa";

  const apiScripts = page => page.locator('script[src$="/iframe_api"]');
  const restoreDefaults = page =>
    page.getByText("Defaults", { exact: true }).click();
  const expectPlayers = (page, count) =>
    expect.poll(() => page.evaluate(() => window.YT?.players.size)).toBe(count);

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

  test("keeps a silenced video silent when it repeats", async ({ page }) => {
    const player = page.locator("iframe");

    await page.goto("./");
    await saveSong(page, VIDEO);
    await toggleSound(page);
    await expect(player).toHaveAttribute("data-muted", "false");
    await toggleSound(page);
    await expect(player).toHaveAttribute("data-muted", "true");
    await player.dispatchEvent("ended");
    await expect(player).toHaveAttribute("data-state", "playing");
    await expect(player).toHaveAttribute("data-muted", "true");

    await toggleSound(page);
    await expect(player).toHaveAttribute("data-muted", "false");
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

  test("keeps a player that works when the connection returns", async ({
    page
  }) => {
    const player = page.locator("iframe");

    await page.goto("./");
    await saveSong(page, VIDEO);
    // Applied when the player is ready.
    await expect(player).toHaveAttribute("data-volume", "75");
    const kept = await player.evaluate(iframe => {
      window.dispatchEvent(new Event("online"));
      return iframe.isConnected;
    });
    expect(kept).toBe(true);
    await expectPlayers(page, 1);
  });

  test("returns to the audio muted and at the volume of the slider", async ({
    page
  }) => {
    const player = page.locator("iframe");
    const audio = page.locator("audio");

    await page.goto("./");
    await saveSong(page, VIDEO);
    await toggleSound(page);
    await expect(player).toHaveAttribute("data-state", "playing");
    await pressOnVolume(page, "ArrowLeft", 5);
    await expect(player).toHaveAttribute("data-volume", "70");

    await restoreDefaults(page);
    await expectVolume(page, 0.7);
    await expect(audio).toHaveJSProperty("muted", true);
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

  test.describe("player window", () => {
    test.use({
      hasTouch: true,
      storageState: savedConfig({ song: VIDEO, showPlayer: true })
    });

    test("moves with the mouse and with touch", async ({
      page,
      browserName
    }) => {
      const player = page.locator("iframe");
      await page.goto("./");
      const start = await player.boundingBox();
      // The strip above the video, where the move icon is.
      const x = start.x + 100;
      const y = start.y - 10;
      const expectMoved = (dx, dy) =>
        expect
          .poll(() => player.boundingBox())
          .toMatchObject({ x: start.x + dx, y: start.y + dy });

      await page.mouse.move(x, y);
      await page.mouse.down();
      // Ends over the video, which would keep the events to itself.
      await page.mouse.move(x + 60, y - 50, { steps: 5 });
      await expectMoved(60, -50);
      await page.mouse.move(x + 60, y - 40);
      await page.mouse.up();
      await page.mouse.move(x, y);
      await expectMoved(60, -40);

      // After the part of the mouse, which runs in every engine.
      test.skip(browserName !== "chromium", "Simulates the touch with CDP");
      const touch = await page.context().newCDPSession(page);
      const send = (type, ...touchPoints) =>
        touch.send("Input.dispatchTouchEvent", { type, touchPoints });
      await send("touchStart", { x: x + 60, y: y - 40 });
      await send("touchMove", { x: x + 80, y: y - 60 });
      await send("touchMove", { x: x + 100, y: y - 90 });
      await send("touchEnd");
      await expectMoved(100, -90);
    });

    test("changes the width without moving", async ({ page }) => {
      const player = page.locator("iframe");
      await page.goto("./");
      const { x, y, width } = await player.boundingBox();
      await player.hover();
      await page.locator(".fa-arrows-alt-h").hover();
      const right = x + width - 5;
      await page.mouse.move(right, y + 165);
      await page.mouse.down();
      await page.mouse.move(right + 120, y + 100, { steps: 5 });
      await page.mouse.up();
      await expect
        .poll(() => player.boundingBox())
        .toMatchObject({ x, y, width: width + 120 });
    });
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
      await expect(page.locator("iframe")).toHaveAttribute(
        "src",
        /\/embed\/aaaaaaaaaaa\b/
      );
    });
  }
});
