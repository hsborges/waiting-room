import { expect, setTimer, test } from "./fixtures";

// Simulated: a browser without a screen may not give it.
const simulate = (page, wakeLock) =>
  page.addInitScript(kind => {
    window.locks = 0;
    const request = async () => {
      if (kind === "denied") throw new DOMException("No", "NotAllowedError");
      window.locks++;
      return { release: async () => window.locks-- };
    };
    Object.defineProperty(navigator, "wakeLock", {
      value: kind === "missing" ? undefined : { request }
    });
  }, wakeLock);

const expectLocks = (page, count) =>
  expect.poll(() => page.evaluate(() => window.locks)).toBe(count);

// Paused, or the time of a slow machine would also count.
test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-01T12:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T12:00:01Z"));
});

test("keeps the screen on during the countdown", async ({ page }) => {
  await simulate(page, "given");
  await page.goto("./");
  await expectLocks(page, 0);
  await setTimer(page, "01", "00");
  await expectLocks(page, 1);

  // Still counting, also in the settings and after a reload.
  await page.getByRole("link", { name: "Options" }).click();
  await expect(page.getByRole("heading", { name: "Options" })).toBeVisible();
  await expectLocks(page, 1);
  await page.reload();
  await expectLocks(page, 1);
  await page.getByRole("link", { name: "Home" }).click();

  await page.getByRole("timer").hover();
  await page.getByTestId("timer-toggle").click();
  await expectLocks(page, 0);
  await page.getByTestId("timer-toggle").click();
  await expectLocks(page, 1);
  await page.clock.runFor(61000);
  await expect(page.getByText("Starting now")).toBeVisible();
  await expectLocks(page, 0);
});

for (const kind of ["denied", "missing"]) {
  test(`counts down as before with the lock ${kind}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", error => errors.push(error));
    await simulate(page, kind);
    await page.goto("./");
    await setTimer(page, "01", "00");
    await page.clock.runFor(5500);
    await expect(page.getByRole("timer")).toHaveText("00:55");
    await expect(page.getByRole("alert")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
