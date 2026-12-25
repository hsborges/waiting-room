import { test, expect } from "./fixtures";

test.use({ storageState: { cookies: [], origins: [] } });

test("shows the tour on the first visit only", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-01T12:00:00Z") });
  await page.goto("./");
  await expect(page.getByText("Starting soon")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.clock.runFor(3000);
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
  await expect(page.getByText("Welcome!")).toBeHidden();
});
