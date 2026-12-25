import { expect, openConfig, openHome, savedConfig, test } from "./fixtures";

const DEFAULTS = {
  title: "Meeting",
  subtitle: "Starting soon",
  song: "",
  showPlayer: false
};
const CUSTOM = {
  title: "Algorithms",
  subtitle: "Back in 5 minutes",
  song: "https://www.youtube.com/watch?v=aaaaaaaaaaa",
  showPlayer: true
};

const stored = (page, key) =>
  page.evaluate(name => localStorage.getItem(name), key);

// Runs once, unlike addInitScript, which would undo the changes on a reload.
async function openWith(page, items) {
  await page.goto("./");
  await page.evaluate(entries => {
    localStorage.clear();
    for (const [key, value] of entries) localStorage.setItem(key, value);
  }, Object.entries(items));
  await page.reload();
}

async function expectConfig(page, { title, subtitle, song, showPlayer }) {
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  await expect(page.getByText(subtitle, { exact: true })).toBeVisible();
  await openConfig(page);
  await expect(page.getByTestId("title")).toHaveValue(title);
  await expect(page.getByTestId("subtitle")).toHaveValue(subtitle);
  await expect(page.getByTestId("song")).toHaveValue(song);
  await expect(page.getByRole("checkbox")).toBeChecked({ checked: showPlayer });
}

let errors;

test.beforeEach(({ page }) => {
  errors = [];
  page.on("pageerror", error => errors.push(error));
});

test.afterEach(() => expect(errors).toEqual([]));

test.describe("with a config saved by version 1.4.0", () => {
  test.use({ storageState: savedConfig(CUSTOM) });

  test("converts it once and keeps the old key", async ({ page }) => {
    const old = JSON.stringify({ config: CUSTOM });

    await page.goto("./");
    expect(JSON.parse(await stored(page, "waiting-room"))).toEqual({
      config: CUSTOM
    });

    await openConfig(page);
    await page.getByTestId("title").fill("Databases");
    await page.getByText("Save", { exact: true }).click();
    await openHome(page);
    await page.reload();
    await expectConfig(page, { ...CUSTOM, title: "Databases" });
    expect(await stored(page, "vuex")).toBe(old);
  });
});

test("stores nothing before the first change", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByText(DEFAULTS.title, { exact: true })).toBeVisible();
  expect(await stored(page, "waiting-room")).toBeNull();
});

for (const key of ["waiting-room", "vuex"]) {
  for (const value of [
    "{not json",
    "",
    "null",
    "[]",
    '"text"',
    '{"config":null}',
    '{"config":"text"}',
    '{"config":{"title":1,"subtitle":{"a":1},"song":42,"showPlayer":"yes"}}'
  ]) {
    test(`uses the defaults when ${key} has ${value || "an empty text"}`, async ({
      page
    }) => {
      await openWith(page, { [key]: value });
      await expectConfig(page, DEFAULTS);
    });
  }

  test(`keeps only the valid fields of ${key}`, async ({ page }) => {
    const config = { ...CUSTOM, subtitle: null, song: ["a"], unknown: "x" };
    const expected = { ...DEFAULTS, title: CUSTOM.title, showPlayer: true };

    await openWith(page, { [key]: JSON.stringify({ config }) });
    await expectConfig(page, expected);
    await page.getByText("Save", { exact: true }).click();
    expect(JSON.parse(await stored(page, "waiting-room"))).toEqual({
      config: { ...expected, song: null }
    });
  });
}

test("uses the old key when the new one is not readable", async ({ page }) => {
  await openWith(page, {
    "waiting-room": "{not json",
    vuex: JSON.stringify({ config: CUSTOM })
  });
  await expectConfig(page, CUSTOM);
});

for (const [name, breakStorage] of [
  [
    "blocked",
    () =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("Denied", "SecurityError");
        }
      })
  ],
  [
    "full",
    () => {
      Storage.prototype.setItem = () => {
        throw new DOMException("Full", "QuotaExceededError");
      };
    }
  ]
]) {
  test(`applies the config until the page closes when the storage is ${name}`, async ({
    page
  }) => {
    await page.addInitScript(breakStorage);
    await page.goto("./");
    await openConfig(page);
    await page.getByTestId("title").fill(CUSTOM.title);
    await page.getByText("Save", { exact: true }).click();
    await openHome(page);
    await expectConfig(page, { ...DEFAULTS, title: CUSTOM.title });
    await page.getByText("Defaults", { exact: true }).click();
    await expect(page.getByTestId("title")).toHaveValue(DEFAULTS.title);
  });
}

test.describe("with a full storage and a config of version 1.4.0", () => {
  test.use({ storageState: savedConfig(CUSTOM) });

  test("still loads the old config", async ({ page }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException("Full", "QuotaExceededError");
      };
    });
    await page.goto("./");
    await expectConfig(page, CUSTOM);
  });
});
