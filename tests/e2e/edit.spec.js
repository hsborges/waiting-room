import { MESSAGES } from "../../src/messages.ts";
import { MAX_TEXT_LENGTH } from "../../src/text";
import { THEMES } from "../../src/themes";
import { expect, openConfig, openHome, test } from "./fixtures";

const field = (page, name) => page.getByRole("textbox", { name, exact: true });

// Replaces the whole text, as the user does, and leaves the focus on it.
async function type(page, name, text) {
  await field(page, name).click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type(text);
}

const stored = page =>
  page.evaluate(() => JSON.parse(localStorage.getItem("waiting-room")));

// Puts both formats in the clipboard, as a copy from another page does.
async function copy(page, formats) {
  await page.evaluate(content => {
    document.addEventListener(
      "copy",
      event => {
        event.preventDefault();
        event.clipboardData.setData("text/html", content.html);
        event.clipboardData.setData("text/plain", content.text);
      },
      { once: true }
    );
    document.execCommand("copy");
  }, formats);
}

test.beforeEach(({ page }) => page.goto("./"));

test("saves the title with Enter and the subtitle on blur", async ({
  page
}) => {
  await type(page, "Title", "Algorithms");
  await page.keyboard.press("Enter");
  await expect(field(page, "Title")).not.toBeFocused();
  await type(page, "Subtitle", "Back in 5 minutes");
  await page.mouse.click(5, 5);
  await expect(page.getByRole("alert")).toHaveCount(0);

  await page.reload();
  await expect(field(page, "Title")).toHaveText("Algorithms");
  await expect(field(page, "Subtitle")).toHaveText("Back in 5 minutes");

  await openConfig(page);
  await expect(page.getByTestId("title")).toHaveValue("Algorithms");
  await expect(page.getByTestId("subtitle")).toHaveValue("Back in 5 minutes");
});

test("saves an edit when the user leaves for the settings", async ({
  page
}) => {
  await type(page, "Title", "Algorithms");
  await openConfig(page);
  await expect(page.getByTestId("title")).toHaveValue("Algorithms");
});

test("cancels the edit with Esc", async ({ page }) => {
  await type(page, "Title", "Algorithms");
  await page.keyboard.press("Escape");
  await expect(field(page, "Title")).toHaveText("Meeting");
  await expect(field(page, "Title")).not.toBeFocused();
  expect(await stored(page)).toBeNull();
});

test("goes back to the previous text when it is emptied", async ({ page }) => {
  await type(page, "Title", "Algorithms");
  await page.keyboard.press("Enter");
  await field(page, "Title").click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Delete");
  await page.keyboard.press("Enter");
  await expect(field(page, "Title")).toHaveText("Algorithms");
  expect((await stored(page)).config.title).toBe("Algorithms");
});

test("an empty subtitle takes no space, and the settings fill it again", async ({
  page
}) => {
  const saveSubtitle = async text => {
    await openConfig(page);
    await page.getByTestId("subtitle").fill(text);
    await page.getByText("Save", { exact: true }).click();
    await openHome(page);
    await expect(field(page, "Title")).toBeVisible();
  };
  for (const text of ["", "  "]) {
    await saveSubtitle(text);
    await expect(field(page, "Subtitle")).toHaveCount(0);
    // Only the padding, the same as above the title.
    const gap = await page.locator(".message").evaluate(message => {
      const { bottom } = message.getBoundingClientRect();
      return bottom - message.lastElementChild.getBoundingClientRect().bottom;
    });
    expect(gap).toBe(15);
    await expect(page.locator(".message > *")).toHaveCount(1);
  }

  await saveSubtitle("Back soon");
  await page.reload();
  await expect(field(page, "Subtitle")).toHaveText("Back soon");
});

for (const [language, locale] of [
  ["en", "en-GB"],
  ["pt", "pt-BR"]
]) {
  const texts = MESSAGES[language];
  const title = texts.defaultTitle;

  test.describe(`an empty title in ${locale}`, () => {
    test.use({ locale });
    const heading = page => page.getByRole("heading");

    test("saved in the settings is the default one", async ({ page }) => {
      const save = page.getByRole("button", {
        name: new RegExp(`^(${texts.save}|${texts.saved})$`)
      });
      for (const text of ["", "  "]) {
        await openConfig(page);
        await page.getByTestId("title").fill("Algorithms");
        await save.click();
        await page.getByTestId("title").fill(text);
        await save.click();
        await expect(page.getByTestId("title")).toHaveValue(title);
        expect((await stored(page)).config.title).toBeNull();
        await openHome(page);
        await expect(heading(page)).toHaveText(title);
      }
    });

    test("is the default one in a link, not the saved one", async ({
      page
    }) => {
      await type(page, texts.title, "Saved");
      await page.keyboard.press("Enter");
      await page.goto("./?title=&subtitle=");
      await expect(heading(page)).toHaveText(title);
      await expect(page.locator(".message > *")).toHaveCount(1);
      await openConfig(page);
      await expect(page.getByTestId("title")).toHaveValue(title);
      expect((await stored(page)).config.title).toBe("Saved");
    });

    test("saved by an earlier version is the default one", async ({ page }) => {
      await page.evaluate(() => {
        const config = { title: "", subtitle: "Soon" };
        localStorage.setItem("waiting-room", JSON.stringify({ config }));
      });
      await page.reload();
      await expect(heading(page)).toHaveText(title);
    });
  });
}

test("an emptied title is not an unsaved change of the default", async ({
  page
}) => {
  await openConfig(page);
  await page.getByTestId("title").fill("");
  await openHome(page);
  await expect(field(page, "Title")).toHaveText("Meeting");
});

test("pastes only the plain text", async ({ page }) => {
  await copy(page, {
    html: '<b>Algorithms</b><br><img src="x" onerror="window.hacked = true">',
    text: "<b>Algorithms</b>\nand data"
  });
  await field(page, "Title").click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("ControlOrMeta+v");
  await expect(field(page, "Title")).toContainText("<b>Algorithms</b>");
  await expect(field(page, "Title").locator("b, img")).toHaveCount(0);

  await page.keyboard.press("Enter");
  await page.reload();
  await expect(field(page, "Title")).toHaveText("<b>Algorithms</b> and data");
  await expect(field(page, "Title").locator("*")).toHaveCount(0);
  expect(await page.evaluate(() => window.hacked)).toBeUndefined();
});

test("drops only the plain text", async ({ page }) => {
  await page.evaluate(() => {
    const source = document.createElement("div");
    source.id = "source";
    source.draggable = true;
    source.textContent = "drag";
    source.style = "position: fixed; top: 0; left: 0";
    source.addEventListener("dragstart", event => {
      event.dataTransfer.setData("text/html", "<b>Dropped</b>");
      event.dataTransfer.setData("text/plain", "Dropped");
    });
    document.body.append(source);
  });
  await page.locator("#source").dragTo(field(page, "Subtitle"));
  await expect(field(page, "Subtitle")).toContainText("Dropped");
  await expect(field(page, "Subtitle").locator("b")).toHaveCount(0);

  await field(page, "Subtitle").press("Enter");
  expect((await stored(page)).config.subtitle).toContain("Dropped");
});

test("limits the length on both screens", async ({ page }) => {
  const long = "a".repeat(MAX_TEXT_LENGTH + 5);
  await type(page, "Title", long);
  await page.keyboard.press("Enter");
  await expect(field(page, "Title")).toHaveText(long.slice(5));

  await openConfig(page);
  await page.getByTestId("subtitle").click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type(long);
  await expect(page.getByTestId("subtitle")).toHaveValue(long.slice(5));
});

test("shows the focus of the keyboard", async ({ page }) => {
  for (const name of ["Title", "Subtitle"]) {
    await field(page, name).focus();
    await expect(field(page, name)).toHaveCSS("outline-style", "solid");
    await expect(field(page, name)).toHaveCSS("outline-width", "2px");
  }
});

test("shows on hover that the texts can be edited, in every theme", async ({
  page
}) => {
  for (const theme of THEMES) {
    await page.evaluate(id => {
      document.documentElement.dataset.theme = id;
    }, theme);
    for (const name of ["Title", "Subtitle"]) {
      const text = field(page, name);
      await expect(text).toHaveCSS("outline-style", "none");
      const box = await text.boundingBox();

      await text.hover();
      await expect(text).toHaveCSS("cursor", "text");
      await expect(text).toHaveCSS("outline-style", "dashed");
      expect(await text.boundingBox()).toEqual(box);

      // The focus ring replaces it, also under the mouse.
      await text.click();
      await expect(text).toHaveCSS("outline-style", "solid");
      await page.keyboard.press("Escape");
      await expect(text).toHaveCSS("outline-style", "dashed");
      await page.mouse.move(5, 5);
    }
  }
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("shows the ring on a tap and nothing after it", async ({ page }) => {
    for (const name of ["Title", "Subtitle"]) {
      const text = field(page, name);
      await text.tap();
      await expect(text).toBeFocused();
      await expect(text).toHaveCSS("outline-style", "solid");
      await page.keyboard.press("Enter");
      await expect(text).toHaveCSS("outline-style", "none");
    }
  });
});

test.describe("when the storage is full", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install();
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException("Full", "QuotaExceededError");
      };
    });
    await page.reload();
  });

  test("warns for a while on the start screen", async ({ page }) => {
    await type(page, "Title", "Algorithms");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("alert")).toContainText("Not saved");
    await expect(field(page, "Title")).toHaveText("Algorithms");
    await page.clock.runFor(10000);
    await expect(page.getByRole("alert")).toHaveCount(0);

    await openConfig(page);
    await expect(page.getByRole("alert")).toContainText("Not saved");
  });

  test("does not say that the settings were saved", async ({ page }) => {
    await openConfig(page);
    await expect(page.getByRole("alert")).toHaveCount(0);
    for (const button of ["Save", "Defaults"]) {
      await page.getByText(button, { exact: true }).click();
      await expect(page.getByRole("alert")).toContainText("Not saved");
      await expect(page.getByText("Saved", { exact: true })).toHaveCount(0);
    }
  });
});
