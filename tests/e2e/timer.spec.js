import { expect, openConfig, openHome, setTimer, test } from "./fixtures";

const expectTime = (page, time) =>
  expect(page.getByText(time, { exact: true })).toBeVisible();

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

test("pauses again after a paused timer is changed", async ({ page }) => {
  await setTimer(page, "01", "30");
  await togglePause(page, "01:30");
  await page.getByText("01:30", { exact: true }).hover();
  await setTimer(page, "00", "20");
  await page.clock.runFor(5500);
  await expectTime(page, "00:15");
  await togglePause(page, "00:15");
  await page.clock.runFor(5000);
  await expectTime(page, "00:15");
});

test("edits the timer with the keyboard", async ({ page }) => {
  const minutes = page.getByLabel("Minutes");
  const seconds = page.getByLabel("Seconds");

  await page.getByTestId("timer-settings").click();
  await expect(minutes).toHaveValue("00");
  await expect(minutes).toBeFocused();
  await page.keyboard.type("5");
  await page.keyboard.press("Tab");
  await expect(seconds).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Tab");
  await expect(page.getByTestId("timer-confirm")).toBeFocused();
  await page.keyboard.press("Enter");
  await expectTime(page, "05:01");
});

test("clears the timer when the fields are empty", async ({ page }) => {
  await setTimer(page, "01", "30");
  await expectTime(page, "01:30");
  await page.getByText("01:30", { exact: true }).hover();
  await setTimer(page, "", "");
  await expectTime(page, "00:00");
  await expect(page.getByTestId("timer-toggle")).toHaveCount(0);
});

for (const value of ["60", "-1", "1.5"]) {
  test(`does not start with the invalid value ${value}`, async ({ page }) => {
    await setTimer(page, value, "30");
    await expect(page.getByLabel("Minutes")).toBeFocused();
    await page.getByLabel("Minutes").fill("59");
    await page.getByLabel("Seconds").press("Enter");
    await expectTime(page, "59:30");
  });
}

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

  await expectTime(page, "01:20");
  await page.clock.runFor(5000);
  await expectTime(page, "01:20");
});

test("resumes after a long pause on another screen", async ({ page }) => {
  await setTimer(page, "01", "30");
  await page.clock.runFor(10500);
  await togglePause(page, "01:20");
  await openConfig(page);
  await expect(page.getByText("Options")).toBeVisible();
  // Longer than the time left.
  await page.clock.runFor(120000);
  await openHome(page);

  await togglePause(page, "01:20");
  await page.clock.runFor(10500);
  await expectTime(page, "01:10");

  // The new end time also survives a change of screen.
  await openConfig(page);
  await expect(page.getByText("Options")).toBeVisible();
  await page.clock.runFor(10000);
  await openHome(page);
  await expectTime(page, "01:00");
});

test("keeps counting after a reload", async ({ page }) => {
  await setTimer(page, "01", "30");
  await page.clock.runFor(10500);
  await page.reload();
  await expectTime(page, "01:20");
  await page.clock.runFor(10000);
  await expectTime(page, "01:10");
});

test("stays paused after a reload", async ({ page }) => {
  await setTimer(page, "01", "30");
  await page.clock.runFor(10500);
  await togglePause(page, "01:20");
  await page.reload();
  await expectTime(page, "01:20");
  // Longer than the time left.
  await page.clock.runFor(120000);
  await expectTime(page, "01:20");

  await togglePause(page, "01:20");
  await page.clock.runFor(10500);
  await expectTime(page, "01:10");
});

const savedTimer = page =>
  page.evaluate(() => JSON.parse(sessionStorage.getItem("waiting-room")));

test("drops a finished timer on a reload", async ({ page }) => {
  await setTimer(page, "00", "20");
  await page.clock.runFor(30000);
  await expectTime(page, "00:00");
  await page.reload();
  await expectTime(page, "00:00");
  await expect(page.getByTestId("timer-toggle")).toHaveCount(0);
  expect(await savedTimer(page)).toEqual({
    timer: { endsAt: null, remaining: null }
  });
});

const NOW = Date.parse("2026-01-01T12:00:01Z");

for (const timer of [
  "text",
  { endsAt: `${NOW + 60000}`, remaining: "60000" },
  { endsAt: [NOW + 60000], remaining: true },
  { endsAt: NOW + 2 * 60 * 60 * 1000 },
  { endsAt: NOW - 1000 },
  { remaining: 2 * 60 * 60 * 1000 },
  { remaining: -1000 }
]) {
  test(`ignores the saved timer ${JSON.stringify(timer)}`, async ({ page }) => {
    await page.evaluate(
      value => sessionStorage.setItem("waiting-room", value),
      JSON.stringify({ timer })
    );
    await page.reload();
    await expectTime(page, "00:00");
    await expect(page.getByTestId("timer-toggle")).toHaveCount(0);
  });
}

test("has one timer per tab", async ({ page, context }) => {
  await setTimer(page, "01", "30");
  const other = await context.newPage();
  await other.goto("./");
  await expectTime(other, "00:00");
  await setTimer(other, "05", "00");
  await page.reload();
  await expectTime(page, "01:30");
});
