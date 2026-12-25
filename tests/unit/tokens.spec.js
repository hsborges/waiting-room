import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const design = readFileSync("DESIGN.md", "utf8").split(/^---$/m)[1];
const css = readFileSync("src/tokens.css", "utf8");
const [root, phone] = css.split("@media (max-width: 600px)");

const variables = (block, prefix) =>
  Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*([^;]+);/g)]
      .filter(([, name]) => name.startsWith(prefix))
      .map(([, name, value]) => [name.slice(prefix.length), value])
  );
// What is indented below `name:`.
const group = (text, name) =>
  text.match(new RegExp(`^( *)${name}:\n((?:\\1 +.*\n)+)`, "m"))[2];
const fields = text =>
  Object.fromEntries(
    [...text.matchAll(/^ +([\w-]+): (.+)$/gm)].map(([, name, value]) => [
      name,
      value.replace(/^"(.*)"$/, "$1")
    ])
  );

test.each([
  ["colors", "color-"],
  ["spacing", "spacing-"],
  ["rounded", "rounded-"]
])("has the %s of DESIGN.md", (name, prefix) => {
  const tokens = fields(group(design, name).toLowerCase());
  expect(variables(root, prefix)).toEqual(tokens);
});

test("the manifest and the page have the background of DESIGN.md", () => {
  const { background } = variables(root, "color-");
  const manifest = JSON.parse(readFileSync("public/site.webmanifest", "utf8"));
  expect(manifest.theme_color).toBe(background);
  expect(manifest.background_color).toBe(background);
  expect(readFileSync("index.html", "utf8")).toContain(
    `<meta name="theme-color" content="${background}" />`
  );
});

test("has the motion of DESIGN.md", () => {
  const motion = group(design, "motion");
  for (const [name, value] of Object.entries(variables(root, "motion-"))) {
    const { duration, timingFunction } = fields(group(motion, name));
    expect(value).toBe(`${duration} ${timingFunction}`);
  }
});

test("has the typography of DESIGN.md", () => {
  // DESIGN.md has the smallest size of the texts that grow with the window.
  const [, smallest] = root.match(/--content-size: clamp\((\d+px),/);
  const [base, sm] = group(design, "typography").split(/^ {2}sm:\n/m);
  for (const [block, text] of [
    [root, base],
    [phone, sm]
  ]) {
    const fonts = variables(block, "font-");
    expect(Object.keys(fonts)).toHaveLength(text.match(/fontFamily/g).length);
    for (const [name, value] of Object.entries(fonts)) {
      const font = fields(group(text, name));
      const { fontWeight, fontSize, lineHeight, fontFamily } = font;
      // The license of Iceland reserves its name.
      const family = fontFamily.replace("Iceland", "Waiting Room Text");
      const actual = value.replace("var(--content-size)", smallest);
      expect(actual.replaceAll('"', "")).toBe(
        `${fontWeight} ${fontSize} / ${lineHeight} ${family}`
      );
    }
  }
});
