import { expect, test } from "./fixtures";

test.use({ storageState: { cookies: [], origins: [] } });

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
  await expect(page.getByText("configure a countdown timer")).toBeVisible();
  await page.getByRole("button", { name: "Previous" }).click();
  await expect(page.getByText("Welcome!")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("turn sound on/off")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByText("turn sound on/off")).toBeHidden();

  await page.reload();
  await expect(page.getByText("Starting soon")).toBeVisible();
  await page.clock.runFor(5000);
  await expectNoTour(page);
});
