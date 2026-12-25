import { version } from "../../package.json";
import {
  expect,
  expectKnownBug,
  openConfig,
  openHome,
  savedConfig,
  saveSong,
  test
} from "./fixtures";

const DEFAULTS = { title: "Meeting", subtitle: "Starting soon" };
const CUSTOM = { title: "Algorithms", subtitle: "Back in 5 minutes" };

async function expectHome(page, { title, subtitle }) {
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  await expect(page.getByText(subtitle, { exact: true })).toBeVisible();
}

test("navigates between home and config", async ({ page }) => {
  await page.goto("./");
  await expectHome(page, DEFAULTS);

  await openConfig(page);
  await expect(page).toHaveURL(/\/waiting-room\/config$/);
  await expect(page.getByText("Options")).toBeVisible();

  await openHome(page);
  await expect(page).toHaveURL(/\/waiting-room\/$/);
  await expectHome(page, DEFAULTS);

  await page.goBack();
  await expect(page.getByText("Options")).toBeVisible();
});

for (const url of ["./config", "./config/"]) {
  test(`opens and reloads ${url} directly`, async ({ page }) => {
    const opened = await page.goto(url);
    expect(opened.status()).toBe(200);
    await expect(page.getByText("Options")).toBeVisible();

    const reloaded = await page.reload();
    expect(reloaded.status()).toBe(200);
    await expect(page.getByText("Options")).toBeVisible();

    await page.getByTestId("sound-toggle").click();
    await expect(page.locator("audio")).toHaveJSProperty("paused", false);

    await openHome(page);
    await expectHome(page, DEFAULTS);
  });
}

test("shows an error page with a way back on unknown routes", async ({
  page
}) => {
  const response = await page.goto("./missing/page");
  expect(response.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Page not found" })
  ).toBeVisible();

  await openHome(page);
  await expectHome(page, DEFAULTS);
});

test("shows the version of package.json in the footer", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByText(`v${version}`, { exact: true })).toBeVisible();
});

test("saves the config and keeps it after a reload", async ({ page }) => {
  await page.goto("./");
  await openConfig(page);
  await expect(page.getByTestId("title")).toHaveValue(DEFAULTS.title);
  await page.getByTestId("title").fill(CUSTOM.title);
  await page.getByTestId("subtitle").fill(CUSTOM.subtitle);
  await page.getByRole("checkbox").check();
  await page.getByText("Save", { exact: true }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();

  await openHome(page);
  await expectHome(page, CUSTOM);
  await page.reload();
  await expectHome(page, CUSTOM);

  await openConfig(page);
  await expect(page.getByTestId("title")).toHaveValue(CUSTOM.title);
  await expect(page.getByTestId("subtitle")).toHaveValue(CUSTOM.subtitle);
  await expect(page.getByRole("checkbox")).toBeChecked();
});

test("discards changes that were not saved", async ({ page }) => {
  await page.goto("./");
  await openConfig(page);
  await page.getByTestId("title").fill(CUSTOM.title);
  await openHome(page);
  await expectHome(page, DEFAULTS);
});

test.describe("with a config saved by version 1.4.0", () => {
  test.use({
    storageState: savedConfig({
      ...CUSTOM,
      song: "https://www.youtube.com/watch?v=aaaaaaaaaaa",
      showPlayer: true
    })
  });

  test("loads every setting", async ({ page }) => {
    await page.goto("./");
    await expectHome(page, CUSTOM);
    await expect(page.locator("iframe")).toBeVisible();
    await expect(page.locator("iframe")).toHaveAttribute(
      "src",
      /\/embed\/aaaaaaaaaaa\b/
    );

    await openConfig(page);
    await expect(page.getByTestId("title")).toHaveValue(CUSTOM.title);
    await expect(page.getByTestId("subtitle")).toHaveValue(CUSTOM.subtitle);
    await expect(page.getByTestId("song")).toHaveValue(
      "https://www.youtube.com/watch?v=aaaaaaaaaaa"
    );
    await expect(page.getByRole("checkbox")).toBeChecked();
  });

  test("restores the defaults and keeps them after a reload", async ({
    page
  }) => {
    await page.goto("./");
    await openConfig(page);
    await page.getByText("Defaults", { exact: true }).click();
    await expect(page.getByTestId("title")).toHaveValue(DEFAULTS.title);
    await expect(page.getByTestId("subtitle")).toHaveValue(DEFAULTS.subtitle);
    await expect(page.getByTestId("song")).toHaveValue("");
    await expect(page.getByRole("checkbox")).not.toBeChecked();

    await openHome(page);
    await page.reload();
    await expectHome(page, DEFAULTS);
    // The iframe takes a while to load; the audio is there only without a song.
    await expect(page.locator("audio")).toHaveCount(1);
    await expect(page.locator("iframe")).toHaveCount(0);
  });
});

for (const song of [
  "https://youtube.com.example.com/watch?v=aaaaaaaaaaa",
  "not a link"
]) {
  test(`does not save the invalid song "${song}"`, async ({ page }) => {
    await page.goto("./");
    await saveSong(page, song);
    await openHome(page);
    await page.reload();
    await openConfig(page);
    await expect(page.getByText("Options")).toBeVisible();

    test.fail(true, "#33: any text is accepted as a song");
    await expectKnownBug(page.getByTestId("song")).toHaveValue("");
  });
}
