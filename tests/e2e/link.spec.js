import fs from "node:fs";
import {
  denyCopy,
  expect,
  openConfig,
  openHome,
  setTimer,
  test
} from "./fixtures";

const VIDEO = "aaaaaaaaaaa";
// 100 characters, the most that the app accepts, with a long word.
const LONG_TITLE =
  "Telecommunications and Advanced Algorithms for the Students of the Engineering Program, Class B 2026";
const SAVED = {
  title: "My room",
  subtitle: "My subtitle",
  song: "",
  showPlayer: true,
  theme: "ocean"
};
// The first example of the documentation, which starts at 17:00 UTC.
const [EXAMPLE] = fs
  .readFileSync("docs/url-parameters.md", "utf8")
  .match(/(?<=```text\n.+)\?.+/);

const text = (page, value) => page.getByText(value, { exact: true });
const button = (page, name) => page.getByRole("button", { name, exact: true });
const notice = page => page.getByText("This room came from a link");
const link = params => `./?${new URLSearchParams(params)}`;
const stored = page =>
  page.evaluate(() => JSON.parse(localStorage.getItem("waiting-room")).config);

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-03-10T16:00:00Z") });
  await page.clock.pauseAt(new Date("2026-03-10T16:00:01Z"));
});

// Runs once, unlike addInitScript, which would undo the changes on a reload.
async function saveSettings(page) {
  await page.goto("./");
  await page.evaluate(
    config => localStorage.setItem("waiting-room", JSON.stringify({ config })),
    SAVED
  );
}

for (const timezoneId of ["America/Campo_Grande", "Asia/Tokyo"]) {
  test.describe(`in ${timezoneId}`, () => {
    test.use({ timezoneId });

    test("opens the documented room at the right time", async ({ page }) => {
      await page.goto(`./${EXAMPLE}`);
      await expect(text(page, "Algorithms class")).toBeVisible();
      await expect(text(page, "Starting soon")).toBeVisible();
      await expect(text(page, "59:59")).toBeVisible();
      await expect(page.locator("iframe")).toHaveAttribute(
        "src",
        /\/embed\/jfKfPfyJRdk\?/
      );
    });
  });
}

test("shows HTML as text", async ({ page }) => {
  const html = '<img src="x" onerror="window.hacked = true"><b>Hi</b>';
  await page.goto(link({ title: html, subtitle: html }));
  for (const name of ["Title", "Subtitle"]) {
    const field = page.getByRole("textbox", { name, exact: true });
    await expect(field).toHaveText(html);
    await expect(field.locator("*")).toHaveCount(0);
  }
  expect(await page.evaluate(() => window.hacked)).toBeUndefined();
});

test("ignores what is not valid, says why and keeps the rest", async ({
  page
}) => {
  const hosts = new Set();
  page.on("request", request => hosts.add(new URL(request.url()).hostname));
  await page.goto(
    link({
      title: "a".repeat(5000),
      subtitle: "Back soon",
      song: `https://evil.example/watch?v=${VIDEO}`,
      startsAt: "2026-03-10T17:00"
    })
  );
  await expect(text(page, "Meeting")).toBeVisible();
  await expect(text(page, "Back soon")).toBeVisible();
  await expect(text(page, "00:00")).toBeVisible();
  const status = page.locator(".link-notice");
  await expect(status).toContainText("Title ignored");
  await expect(status).toContainText("Song ignored");
  await expect(status).toContainText("Start time ignored");
  await expect(status).not.toContainText("evil.example");
  await expect(page.locator("audio")).toHaveCount(1);
  expect([...hosts]).not.toContain("evil.example");
  expect([...hosts]).not.toContain("www.youtube.com");

  await button(page, "Close").click();
  await expect(status).toHaveCount(0);
});

// The most that the screen shows: a long title, the longest time and the notice.
for (const [width, height] of [
  [1920, 1080],
  [1280, 720],
  [1000, 500],
  [360, 720],
  [320, 500]
]) {
  test(`fits a full screen in ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(
      link({
        title: LONG_TITLE,
        startsAt: "2026-03-11T16:30Z"
      })
    );
    const box = locator => locator.boundingBox();
    await expect(text(page, "24:29:59")).toBeVisible();
    await text(page, "24:29:59").hover();
    await page.evaluate(() => scrollTo(0, 0));

    // Neither cut nor over one another, from the top to the bottom.
    const boxes = [
      await box(page.getByRole("link", { name: "Options" })),
      await box(page.getByRole("heading")),
      await box(page.getByRole("textbox", { name: "Subtitle" })),
      await box(page.getByRole("timer")),
      await box(page.getByText("This room came from a link")),
      await box(button(page, "Close")),
      await box(page.getByRole("contentinfo"))
    ];
    boxes.slice(1).forEach((lower, i) => {
      expect(lower.y).toBeGreaterThanOrEqual(boxes[i].y + boxes[i].height);
    });
    for (const { x, width: own } of [
      ...boxes,
      await box(page.getByTestId("timer-toggle"))
    ]) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x + own).toBeLessThanOrEqual(width);
    }
  });
}

test("the title, subtitle and timer grow with the window", async ({ page }) => {
  await page.goto(link({ title: LONG_TITLE, startsAt: "2026-03-11T16:30Z" }));
  await button(page, "Close").click();
  const room = [
    page.getByRole("heading"),
    page.getByRole("textbox", { name: "Subtitle" }),
    page.getByRole("timer")
  ];
  for (const [width, height, size] of [
    [360, 720, 45],
    [480, 270, 45],
    [1000, 500, 72],
    [1280, 720, 72],
    // The width and the height both limit it.
    [1920, 500, 72],
    [1000, 1400, 72],
    // The zoom of 200% divides the window by 2, and still enlarges the text:
    // 72px twice is more than 96px and 120px.
    [1920, 1080, 96],
    [2560, 1440, 120],
    [3840, 2160, 120]
  ]) {
    await page.setViewportSize({ width, height });
    for (const text of room)
      await expect(text).toHaveCSS("font-size", `${size}px`);
    const icon = await page.locator("h1 svg").first().boundingBox();
    expect(icon.height).toBeCloseTo(size, 0);
  }

  // The larger text does not push the timer out of the screen.
  await page.setViewportSize({ width: 1920, height: 1080 });
  await expect(room[2]).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.body.scrollHeight)).toBe(1080);
});

test("offers nothing to save when only the time comes in the link", async ({
  page
}) => {
  await saveSettings(page);
  await page.goto(link({ startsAt: "2026-03-10T17:00Z" }));
  await expect(text(page, "59:59")).toBeVisible();
  await expect(text(page, SAVED.title)).toBeVisible();
  await expect(page.locator(".link-notice")).toHaveCount(0);
});

test("does not send the parameters to YouTube", async ({ page }) => {
  let referer;
  // What the real script sends: the address of the page when it runs.
  await page.route("https://www.youtube.com/iframe_api", route => {
    referer = route.request().headers().referer;
    return route.fulfill({
      contentType: "text/javascript",
      body: "window.sent = [location.href, document.referrer];"
    });
  });
  await page.goto(link({ title: "Secret", song: `youtu.be/${VIDEO}` }));
  await expect(text(page, "Secret")).toBeVisible();
  await page.waitForFunction(() => window.sent);
  expect(await page.evaluate(() => window.sent)).toEqual([
    "http://localhost/waiting-room/",
    ""
  ]);
  expect(referer).toBe("http://localhost/");
  await openConfig(page);
  await openHome(page);
  await expect(page).toHaveURL("http://localhost/waiting-room/");
});

test.describe("with saved settings", () => {
  test.beforeEach(({ page }) => saveSettings(page));

  test("shows the room only in this tab, also after a reload and an edit", async ({
    page,
    context
  }) => {
    await page.goto(link({ title: "From the link" }));
    await expect(notice(page)).toBeVisible();
    await expect(text(page, SAVED.subtitle)).toBeVisible();
    await button(page, "Close").click();
    const subtitle = page.getByRole("textbox", { name: "Subtitle" });
    await subtitle.fill("Edited");
    await subtitle.press("Enter");

    await page.reload();
    await expect(text(page, "From the link")).toBeVisible();
    await expect(text(page, "Edited")).toBeVisible();
    await expect(notice(page)).toHaveCount(0);

    // Not even the defaults replace the saved settings without a Save.
    await openConfig(page);
    await expect(notice(page)).toBeVisible();
    await text(page, "Defaults").click();
    await page.reload();
    await expect(page.getByTestId("title")).toHaveValue("Meeting");

    expect(await stored(page)).toEqual(SAVED);
    const other = await context.newPage();
    await other.goto("./");
    await expect(text(other, SAVED.title)).toBeVisible();
  });

  test("a second link does not mix with the first", async ({ page }) => {
    await page.goto(link({ title: "First", subtitle: "One" }));
    await page.goto(link({ title: "Second" }));
    await expect(text(page, "Second")).toBeVisible();
    await expect(text(page, SAVED.subtitle)).toBeVisible();
  });

  test("an invalid link does not bring back the previous one", async ({
    page
  }) => {
    await page.goto(link({ title: "First" }));
    await expect(text(page, "First")).toBeVisible();
    await page.goto(link({ startsAt: "invalid" }));
    await expect(page.locator(".link-notice")).toContainText(
      "Start time ignored"
    );
    await page.reload();
    await expect(text(page, SAVED.title)).toBeVisible();
  });

  test("replaces them after a Save on the start screen", async ({ page }) => {
    await page.goto(link({ title: "From the link" }));
    await button(page, "Save").click();
    await expect(notice(page)).toHaveCount(0);
    expect(await stored(page)).toEqual({ ...SAVED, title: "From the link" });

    // It is a normal room again.
    await openConfig(page);
    await expect(notice(page)).toHaveCount(0);
    await page.getByTestId("title").fill("Changed");
    await text(page, "Save").click();
    await page.reload();
    await expect(page.getByTestId("title")).toHaveValue("Changed");
  });

  test("replaces them after a Save in the settings", async ({ page }) => {
    await page.goto(link({ title: "From the link" }));
    await openConfig(page);
    await expect(notice(page)).toBeVisible();
    await text(page, "Save").click();
    await expect(notice(page)).toHaveCount(0);
    expect(await stored(page)).toEqual({ ...SAVED, title: "From the link" });
    await openHome(page);
    await expect(page.locator(".link-notice")).toHaveCount(0);
  });
});

test.describe("in a tab with a countdown", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./");
    await setTimer(page, "05", "00");
    await expect(text(page, "05:00")).toBeVisible();
  });

  test("the start time of the link wins, and then what the user does", async ({
    page
  }) => {
    await page.goto(link({ startsAt: "2026-03-10T17:00Z" }));
    await expect(text(page, "59:59")).toBeVisible();
    await text(page, "59:59").hover();
    await page.getByTestId("timer-toggle").click();
    await page.clock.runFor(10000);
    await page.reload();
    await expect(text(page, "59:59")).toBeVisible();
  });

  test("a link without a start time keeps it", async ({ page }) => {
    await page.goto(link({ title: "From the link" }));
    await expect(text(page, "05:00")).toBeVisible();
  });

  test("a start time that has passed clears it", async ({ page }) => {
    await page.goto(link({ startsAt: "2026-03-10T15:00Z" }));
    await expect(text(page, "00:00")).toBeVisible();
    await expect(page.locator(".link-notice")).toContainText("already passed");
    // The notice already says it.
    await expect(page.getByText("Starting now")).toHaveCount(0);
  });
});

test.describe("copy link", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });

  test("copies the form and the countdown", async ({ page }) => {
    await page.goto("./");
    await setTimer(page, "05", "00");
    await openConfig(page);
    await page.getByTestId("title").fill("Q&A + 50% #1");
    await page.getByTestId("song").fill(`youtu.be/${VIDEO}?si=tracker`);
    await button(page, "Copy link").click();
    await expect(button(page, "Copied")).toBeVisible();
    await page.clock.runFor(2000);
    await expect(button(page, "Copy link")).toBeVisible();

    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(Object.fromEntries(new URL(copied).searchParams)).toEqual({
      title: "Q&A + 50% #1",
      subtitle: "Starting soon",
      song: `https://www.youtube.com/watch?v=${VIDEO}`,
      startsAt: expect.stringMatching(/^2026-03-10T16:05:0\d\.\d{3}Z$/)
    });
    // Copying saves nothing.
    expect(await page.evaluate(() => localStorage.length)).toBe(0);

    await page.goto(copied);
    await expect(text(page, "Q&A + 50% #1")).toBeVisible();
    await expect(page.getByText(/^04:5\d$/)).toBeVisible();
  });

  test("does not copy an invalid song", async ({ page }) => {
    await page.goto("./config");
    await page.getByTestId("song").fill("https://example.com/");
    await button(page, "Copy link").click();
    await expect(page.getByRole("alert")).toContainText("Invalid link");
    await expect(button(page, "Copy link")).toBeVisible();
  });

  test("shows the link when the browser does not copy it", async ({ page }) => {
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () =>
        Promise.reject(new DOMException("Denied", "NotAllowedError"));
    });
    await page.goto("./config");
    await button(page, "Copy link").click();
    await expect(page.getByRole("alert")).toContainText(
      "http://localhost/waiting-room/?title=Meeting&subtitle=Starting+soon&song="
    );
  });
});

test.describe("share", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });

  const share = page => button(page, "Share").click();
  // Where the system has a sharing sheet, which ends with an error or not.
  const simulateShare = (page, error) =>
    page.addInitScript(name => {
      window.shared = [];
      navigator.share = async data => {
        window.shared.push(data);
        if (name) throw new DOMException("", name);
      };
    }, error);
  const withoutShare = page =>
    page.addInitScript(() => {
      navigator.share = undefined;
    });
  const copied = page => page.evaluate(() => navigator.clipboard.readText());

  test("copies the room without a countdown", async ({ page }) => {
    await withoutShare(page);
    await page.goto("./");
    await share(page);
    const status = page.locator(".menu").getByRole("status");
    await expect(status).toHaveText("Link copied.");
    await expect(status).toBeInViewport({ ratio: 1 });
    await page.clock.runFor(2000);
    await expect(status).toBeEmpty();
    const params = new URL(await copied(page)).searchParams;
    expect(Object.fromEntries(params)).toEqual({
      title: "Meeting",
      subtitle: "Starting soon",
      song: ""
    });
  });

  test("copies the room on the screen with its countdown", async ({ page }) => {
    await withoutShare(page);
    await page.goto(link({ title: "Q&A + 50% #1", song: `youtu.be/${VIDEO}` }));
    await setTimer(page, "05", "00");
    await share(page);
    await expect(text(page, "Link copied.")).toBeVisible();
    const address = await copied(page);
    expect(new URL(address).searchParams.get("song")).toContain(VIDEO);

    // Without the countdown and the room that the tab already had.
    await page.evaluate(() => sessionStorage.clear());
    await page.goto(address);
    await expect(text(page, "Q&A + 50% #1")).toBeVisible();
    await expect(page.getByText(/^0[45]:\d\d$/)).toBeVisible();
  });

  for (const error of [undefined, "AbortError"]) {
    test(`opens the sharing of the system${error ? ", which the user closes" : ""}`, async ({
      page
    }) => {
      await simulateShare(page, error);
      await page.goto("./");
      await page.evaluate(() => navigator.clipboard.writeText("before"));
      await share(page);
      await expect
        .poll(() => page.evaluate(() => window.shared))
        .toEqual([
          {
            url: "http://localhost/waiting-room/?title=Meeting&subtitle=Starting+soon&song="
          }
        ]);
      await expect(page.getByRole("alert")).toHaveCount(0);
      await expect(page.locator(".menu").getByRole("status")).toBeEmpty();
      expect(await copied(page)).toBe("before");
    });
  }

  test("copies when the sharing of the system fails", async ({ page }) => {
    await simulateShare(page, "NotAllowedError");
    await page.goto("./");
    await share(page);
    await expect(text(page, "Link copied.")).toBeVisible();
  });

  test("shows the link when the browser does not copy it", async ({ page }) => {
    await page.goto("./");
    await denyCopy(page);
    await share(page);
    const address =
      "http://localhost/waiting-room/?title=Meeting&subtitle=Starting+soon&song=";
    await expect(page.getByRole("alert")).toContainText(address);
    await text(page, address).click();
    expect(await page.evaluate(() => getSelection().toString())).toBe(address);
  });

  test.describe("on a touch screen in Portuguese", () => {
    test.use({
      locale: "pt-BR",
      hasTouch: true,
      isMobile: true,
      viewport: { width: 360, height: 720 }
    });

    test("fits next to the open volume", async ({ page }) => {
      await withoutShare(page);
      await page.goto("./");
      await page.getByTestId("sound-toggle").tap();
      await button(page, "Compartilhar").tap();
      const status = text(page, "Link copiado.");
      await expect(status).toBeInViewport({ ratio: 1 });
      const { x, width } = await status.boundingBox();
      const sound = await page.getByTestId("sound-toggle").boundingBox();
      expect(x + width).toBeLessThanOrEqual(sound.x);
      const { width: w, height } = await page
        .getByTestId("share")
        .boundingBox();
      expect([w, height]).toEqual([44, 44]);
    });
  });
});
