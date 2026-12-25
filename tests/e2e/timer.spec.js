import {
  test,
  expect,
  expectKnownBug,
  openConfig,
  openHome,
  setTimer
} from "./fixtures";

const expectTime = (page, time, expectation = expect) =>
  expectation(page.getByText(time, { exact: true })).toBeVisible();

async function togglePause(page, time) {
  // The button only shows up while the pointer is over the timer.
  await page.getByText(time, { exact: true }).hover();
  await page.getByTestId("timer-toggle").click();
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-01T12:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T12:00:01Z"));
  await page.goto("./");
  await expectTime(page, "00:00");
});

// The extra half second keeps the checks away from the turn of a second.

test("counts down, pauses, resumes and ends", async ({ page }) => {
  await setTimer(page, "01", "30");
  await expectTime(page, "01:30");
  await page.clock.runFor(10500);
  await expectTime(page, "01:20");

  await togglePause(page, "01:20");
  await page.clock.runFor(10000);
  await expectTime(page, "01:20");

  await togglePause(page, "01:20");
  await page.clock.runFor(10500);
  await expectTime(page, "01:10");

  await page.clock.runFor(75000);
  await expectTime(page, "00:00");
  await expect(page.getByTestId("timer-toggle")).toHaveCount(0);
  await expect(page.getByTestId("timer-settings")).toBeVisible();
});

test("keeps counting while another screen is open", async ({ page }) => {
  await setTimer(page, "01", "30");
  await openConfig(page);
  await expect(page.getByText("Options")).toBeVisible();
  await page.clock.runFor(10000);
  await openHome(page);
  await expectTime(page, "01:20");
  await page.clock.runFor(10500);
  await expectTime(page, "01:10");
});

test("stays paused after changing screens", async ({ page }) => {
  await setTimer(page, "01", "30");
  await page.clock.runFor(10500);
  await togglePause(page, "01:20");
  await page.clock.runFor(5000);
  await expectTime(page, "01:20");
  await openConfig(page);
  await expect(page.getByText("Options")).toBeVisible();
  await page.clock.runFor(5000);
  await openHome(page);
  await expect(page.getByText("Starting soon")).toBeVisible();

  test.fail(true, "#30: the pause is lost and the countdown goes on");
  await expectTime(page, "01:20", expectKnownBug);
  await page.clock.runFor(5000);
  await expectTime(page, "01:20", expectKnownBug);
});
