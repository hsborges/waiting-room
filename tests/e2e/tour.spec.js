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
  await expect(page.getByText("Here you set the timer")).toBeVisible();
  await page.getByRole("button", { name: "Previous" }).click();
  await expect(page.getByText("Welcome!")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("turn the sound on or off")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByText("turn the sound on or off")).toBeHidden();

  await page.reload();
  await expect(page.getByText("Starting soon")).toBeVisible();
  await page.clock.runFor(5000);
  await expectNoTour(page);
});

test("moves through the tour with the keyboard and leaves with Escape", async ({
  page
}) => {
  await page.clock.install();
  await page.goto("./");
  await page.clock.runFor(3000);
  await expect(page.getByText("Welcome!")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByText("Welcome!")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Here you set the timer")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByText("Welcome!")).toBeVisible();

  // The focus does not leave the balloon.
  const next = page.getByRole("button", { name: "Next" });
  await page.keyboard.press("Tab");
  await expect(next).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(next).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(page.getByText("Welcome!")).toBeHidden();
  const [cookie] = await page.context().cookies();
  expect(cookie).toMatchObject({ name: "tour", value: "1", path: "/" });
});
