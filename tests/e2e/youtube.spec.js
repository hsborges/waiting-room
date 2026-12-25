import { MESSAGES } from "../../src/messages.ts";
import {
  expect,
  openConfig,
  openHome,
  savedConfig,
  saveSong,
  test
} from "./fixtures";

const VIDEO = "aaaaaaaaaaa";
const LIST = "PLaaaaaaaaaa";
const { songError: ERROR, songHelp: HELP } = MESSAGES.en;

test("shows an error tied to the field and saves nothing", async ({ page }) => {
  const song = page.getByTestId("song");
  const error = page.getByRole("alert");

  await page.goto("./");
  await openConfig(page);
  await expect(error).toHaveCount(0);
  await openHome(page);
  await saveSong(page, `https://notyoutube.com/watch?v=${VIDEO}`);
  await expect(error).toHaveText(ERROR);
  await expect(song).toHaveAttribute("aria-invalid", "true");
  await expect(song).toHaveAccessibleDescription(`${ERROR} ${HELP}`);
  await expect(page.getByText("Save", { exact: true })).toBeVisible();
  await expect(page.locator("audio")).toHaveCount(1);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    "notyoutube"
  );

  await song.fill(`https://youtu.be/${VIDEO}`);
  await expect(error).toHaveCount(0);
  await expect(song).toHaveAccessibleDescription(HELP);
  await page.getByText("Save", { exact: true }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(1);
});

test("removes the song when the field is empty", async ({ page }) => {
  await page.goto("./");
  await saveSong(page, `https://youtu.be/${VIDEO}`);
  await expect(page.locator("iframe")).toHaveCount(1);
  await openHome(page);
  await saveSong(page, "");
  await expect(page.locator("audio")).toHaveCount(1);
  await expect(page.locator("iframe")).toHaveCount(0);
});

// Forms that version 1.4.0 played.
for (const [song, src] of [
  [`https://www.youtube.com/watch?v=${VIDEO}`, `/embed/${VIDEO}?`],
  [`www.youtube.com/watch?v=${VIDEO}`, `/embed/${VIDEO}?`],
  [`https://www.youtube.com/watch_popup?v=${VIDEO}`, `/embed/${VIDEO}?`],
  [`https://www.youtube.com/watch?v=${VIDEO}&list=${LIST}`, `list=${LIST}`],
  [`youtube.com/playlist?list=${LIST}`, `list=${LIST}`]
]) {
  test.describe(`with ${song} already saved`, () => {
    test.use({ storageState: savedConfig({ song }) });

    test("keeps playing it", async ({ page }) => {
      const player = page.locator("iframe");

      await page.goto("./");
      await expect(player).toHaveCount(1);
      expect(await player.getAttribute("src")).toContain(src);
      await openConfig(page);
      await expect(page.getByTestId("song")).toHaveValue(song);
      await expect(page.getByRole("alert")).toHaveCount(0);
    });
  });
}

for (const song of ["not a link", `https://example.com/?v=${VIDEO}`]) {
  test.describe(`with the invalid song ${song} already saved`, () => {
    test.use({ storageState: savedConfig({ title: "Algorithms", song }) });

    test("plays the default song and shows the error in the config", async ({
      page
    }) => {
      const errors = [];
      page.on("pageerror", error => errors.push(error));

      await page.goto("./");
      await expect(page.getByText("Algorithms", { exact: true })).toBeVisible();
      await expect(page.locator("audio")).toHaveCount(1);
      await expect(page.locator("iframe")).toHaveCount(0);

      await openConfig(page);
      await expect(page.getByRole("alert")).toHaveText(ERROR);
      await page.getByText("Defaults", { exact: true }).click();
      await expect(page.getByRole("alert")).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  });
}

test.describe("with the player window saved", () => {
  const saved = {
    song: `https://youtu.be/${VIDEO}`,
    showPlayer: true
  };
  test.use({ storageState: savedConfig(saved) });

  test("offers it only with a link, and does not lose it", async ({ page }) => {
    const checkbox = page.getByLabel("Show player");
    const song = page.getByTestId("song");
    const stored = () =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem("waiting-room")).config
      );
    await page.goto("./config");
    await expect(checkbox).toBeChecked();
    await song.fill("not a link");
    await expect(checkbox).toHaveCount(0);
    await song.fill("");
    await expect(checkbox).toHaveCount(0);
    await page.getByText("Save", { exact: true }).click();
    expect(await stored()).toMatchObject({ song: "", showPlayer: true });

    // Without a link, a change of what is hidden is not a change.
    await page.reload();
    await song.fill(saved.song);
    await checkbox.uncheck();
    await song.fill("");
    await expect(checkbox).toHaveCount(0);
    await openHome(page);
    await expect(page).toHaveURL(/\/waiting-room\/$/);

    await openConfig(page);
    await song.fill(saved.song);
    await expect(checkbox).toBeChecked();
  });
});
