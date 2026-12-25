import { expect, openConfig, openHome, setTimer, test } from "./fixtures";

const expectTime = (page, time) =>
  expect(page.getByText(time, { exact: true })).toBeVisible();

const announcement = page => page.locator(".timer").getByRole("status");

// Not the hidden announcement, which has the same role.
const ended = page =>
  page.locator('[role="status"]:not(.visually-hidden)', {
    hasText: "Starting now"
  });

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
  await expect(ended(page)).toBeVisible();
  await expect(page.getByRole("timer")).toHaveCount(0);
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
  // Cleared is not ended, also after a reload.
  await expect(announcement(page)).toHaveText("Timer cleared");
  await page.clock.runFor(5000);
  await page.reload();
  await expectTime(page, "00:00");
  await expect(ended(page)).toHaveCount(0);
});

test("clears the message of the end", async ({ page }) => {
  await setTimer(page, "00", "20");
  await page.clock.runFor(30000);
  await expect(ended(page)).toBeVisible();
  await setTimer(page, "", "");
  await expectTime(page, "00:00");
  await expect(ended(page)).toHaveCount(0);
});

for (const value of ["-1", "1.5"]) {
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

test("still shows the end after a reload and a change of screen", async ({
  page
}) => {
  await setTimer(page, "00", "20");
  await openConfig(page);
  await expect(page.getByText("Options")).toBeVisible();
  // Ends while the screen without the timer is open.
  await page.clock.runFor(30000);
  await expect(page.getByText("Starting now")).toHaveCount(0);
  await openHome(page);
  await expect(ended(page)).toBeVisible();
  await page.reload();
  await expect(ended(page)).toBeVisible();
  await expect(page.getByTestId("timer-toggle")).toHaveCount(0);

  await setTimer(page, "01", "30");
  await expectTime(page, "01:30");
  await expect(ended(page)).toHaveCount(0);
  await page.reload();
  await expectTime(page, "01:30");
  await expect(ended(page)).toHaveCount(0);
});

test("announces the end once", async ({ page }) => {
  await setTimer(page, "00", "20");
  await announcement(page).evaluate(status => {
    window.announced = [];
    new MutationObserver(() =>
      window.announced.push(status.textContent.trim())
    ).observe(status, { childList: true, characterData: true, subtree: true });
  });
  await page.clock.runFor(30000);
  await expect(ended(page)).toBeVisible();

  // The form takes its place, and leaves without a change.
  await page.getByTestId("timer-settings").click();
  await expect(ended(page)).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(ended(page)).toBeVisible();
  await page.clock.runFor(30000);
  expect(await page.evaluate(() => window.announced)).toEqual(["Starting now"]);
});

test("forgets an end of long ago", async ({ page }) => {
  await setTimer(page, "00", "20");
  await page.clock.runFor(30000);
  await expect(ended(page)).toBeVisible();
  // With the page open, as after a night with the computer asleep.
  await page.clock.fastForward("06:00:00");
  await expectTime(page, "00:00");
  await expect(ended(page)).toHaveCount(0);
  await expect(announcement(page)).toBeEmpty();

  await page.reload();
  await expectTime(page, "00:00");
  await expect(ended(page)).toHaveCount(0);
  expect(await savedTimer(page)).toEqual({
    timer: { endsAt: null, remaining: null }
  });
});

test("has an icon that is not the one of the options", async ({ page }) => {
  const path = control => control.locator("path").getAttribute("d");
  const settings = page.getByRole("button", { name: "Set timer" });
  const options = page.getByRole("link", { name: "Options" });
  expect(await path(settings)).not.toBe(await path(options));
});

test("shows the stopwatch over the message only on hover", async ({ page }) => {
  const controls = page.locator(".controls");
  await expect(controls).toHaveCSS("opacity", "1");
  await setTimer(page, "00", "20");
  await page.getByRole("heading").hover();
  await page.clock.runFor(30000);
  await expect(ended(page)).toBeVisible();
  await expect(controls).toHaveCSS("opacity", "0");
  await ended(page).hover();
  await expect(controls).toHaveCSS("opacity", "1");
});

const NOW = Date.parse("2026-01-01T12:00:01Z");

for (const timer of [
  "text",
  { endsAt: `${NOW + 60000}`, remaining: "60000" },
  { endsAt: [NOW + 60000], remaining: true },
  { endsAt: NOW + 26 * 60 * 60 * 1000 },
  { endsAt: NOW - 24 * 60 * 60 * 1000 },
  { endsAt: `${NOW - 1000}` },
  { remaining: 26 * 60 * 60 * 1000 },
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
    await expect(ended(page)).toHaveCount(0);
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

test("shows the hours only while there are any", async ({ page }) => {
  await page.getByTestId("timer-settings").click();
  await page.getByLabel("Hours").fill("1");
  await page.getByTestId("timer-confirm").click();
  await expectTime(page, "01:00:00");
  await page.clock.runFor(1000);
  await expectTime(page, "59:59");
});

test("keeps a timer with hours after a pause and a reload", async ({
  page
}) => {
  await page.getByTestId("timer-settings").click();
  await page.getByLabel("Hours").fill("24");
  await page.getByLabel("Minutes").fill("59");
  await page.getByLabel("Seconds").fill("59");
  await page.getByTestId("timer-confirm").click();
  await page.reload();
  await expectTime(page, "24:59:59");
  await togglePause(page, "24:59:59");
  await page.reload();
  await expectTime(page, "24:59:59");
  await togglePause(page, "24:59:59");
  await page.clock.runFor(10500);
  await expectTime(page, "24:59:49");
});

for (const [minutes, seconds, time] of [
  ["90", "0", "01:30:00"],
  ["0", "90", "01:30"],
  ["59", "60", "01:00:00"],
  ["1500", "0", "25:00:00"]
]) {
  test(`converts ${minutes} min and ${seconds} s to ${time}`, async ({
    page
  }) => {
    await setTimer(page, minutes, seconds);
    await expectTime(page, time);
    await page.reload();
    await expectTime(page, time);
  });
}

for (const [field, value] of [
  ["Hours", "26"],
  ["Minutes", "1501"],
  ["Seconds", "90001"]
]) {
  test(`refuses ${value} in ${field} and says the limit`, async ({ page }) => {
    const input = page.getByLabel(field);
    const error = page.getByRole("alert");
    await page.getByTestId("timer-settings").click();
    await input.fill(value);
    await input.press("Enter");
    await expect(error).toHaveText("Time too long. The limit is 25 hours.");
    await expect(input).toHaveAccessibleDescription(/The limit is 25 hours/);

    await input.fill("2");
    await expect(error).toHaveCount(0);
    await input.fill(value);
    await input.press("Enter");
    await expect(error).toBeVisible();

    // Esc leaves the timer as it was, and the form opens without the error.
    await page.keyboard.press("Escape");
    await expectTime(page, "00:00");
    await page.getByTestId("timer-settings").click();
    await expect(error).toHaveCount(0);
  });
}

for (const minutes of ["5", "10", "15"]) {
  test(`starts ${minutes} minutes with one click`, async ({ page }) => {
    await page.getByTestId("timer-settings").click();
    await page
      .getByRole("button", { name: `${minutes} min`, exact: true })
      .click();
    await expectTime(page, `${minutes.padStart(2, "0")}:00`);
    await expect(announcement(page)).toHaveText("Timer started");
    await expect(page.getByTestId("timer-settings")).toBeFocused();
    await page.clock.runFor(1000);
    await expectTime(page, `${`${minutes - 1}`.padStart(2, "0")}:59`);
  });
}

test("a preset replaces what was typed, a pause and the end", async ({
  page
}) => {
  const preset = page.getByRole("button", { name: "10 min" });
  await setTimer(page, "00", "20");
  await togglePause(page, "00:20");
  await page.getByTestId("timer-settings").click();
  await page.getByLabel("Hours").fill("26");
  await page.getByLabel("Seconds").fill("-1");
  await preset.click();
  await expectTime(page, "10:00");

  await page.clock.runFor(601000);
  await expect(ended(page)).toBeVisible();
  await page.getByTestId("timer-settings").click();
  await preset.click();
  await expectTime(page, "10:00");
  await expect(ended(page)).toHaveCount(0);
});

for (const width of [320, 600, 1280]) {
  test(`fits the hours and the form in ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    const fits = async locator => {
      const box = await locator.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      return box;
    };

    await page.getByTestId("timer-settings").click();
    await page.getByLabel("Hours").fill("24");
    await fits(page.getByLabel("Hours"));
    await fits(page.getByTestId("timer-confirm"));
    await fits(page.getByRole("button", { name: "5 min", exact: true }));
    await fits(page.getByRole("button", { name: "15 min" }));
    await page.getByTestId("timer-confirm").click();

    const time = page.getByText("24:00:00", { exact: true });
    const text = await fits(time);
    await time.hover();
    const settings = await fits(page.getByTestId("timer-settings"));
    await fits(page.getByTestId("timer-toggle"));
    // The controls do not cover the time.
    expect(settings.x).toBeGreaterThanOrEqual(text.x + text.width - 1);
  });
}

test.describe("with a start time", () => {
  // 12:00:01 in UTC is 08:00:01 here.
  test.use({ timezoneId: "America/Campo_Grande" });

  const notice = page => page.getByText("already passed today");

  async function openStartTime(page, time) {
    await page.getByTestId("timer-settings").click();
    await page.getByLabel("Start time").check();
    await page.getByLabel("Starts at").fill(time);
  }

  test("counts down to a time of the local clock", async ({ page }) => {
    await openStartTime(page, "09:30");
    await expect(notice(page)).toBeHidden();
    await page.getByTestId("timer-confirm").click();
    await expectTime(page, "01:29:59");
    await page.clock.runFor(10000);
    await page.reload();
    await expectTime(page, "01:29:49");
  });

  test("says that a past time is tomorrow before starting", async ({
    page
  }) => {
    await openStartTime(page, "08:00");
    await expect(notice(page)).toBeVisible();
    await page.getByLabel("Starts at").fill("08:01");
    await expect(notice(page)).toBeHidden();
    await page.getByLabel("Starts at").fill("08:00");
    await expect(notice(page)).toBeVisible();
    await page.getByTestId("timer-confirm").click();
    await expectTime(page, "23:59:59");
  });

  test("does not start when the time passes with the form open", async ({
    page
  }) => {
    await openStartTime(page, "08:01");
    await page.clock.runFor(60000);
    await page.getByTestId("timer-confirm").click();
    await expect(notice(page)).toBeVisible();
    await page.getByTestId("timer-confirm").click();
    await expectTime(page, "23:59:59");
  });

  test("needs a time and keeps the duration as the first choice", async ({
    page
  }) => {
    await openStartTime(page, "");
    await page.getByTestId("timer-confirm").click();
    await expect(page.getByLabel("Starts at")).toBeFocused();
    await page.getByLabel("Duration").check();
    await page.getByLabel("Minutes").fill("5");
    await page.getByLabel("Minutes").press("Enter");
    await expectTime(page, "05:00");
  });

  test("is chosen with the keyboard", async ({ page, browserName }) => {
    await page.getByTestId("timer-settings").click();
    await expect(page.getByLabel("Minutes")).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(page.getByLabel("Duration")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByLabel("Start time")).toBeChecked();
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Starts at")).toBeFocused();
    test.skip(
      browserName === "webkit",
      "This WebKit ignores keys in the field"
    );
    await page.keyboard.type("0900AM");
    await page.keyboard.press("Enter");
    await expectTime(page, "59:59");
  });
});
