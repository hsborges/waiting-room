import { globSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { detectLanguage, MESSAGES } from "@/messages";
import { THEMES } from "@/themes";

// { a: { b: "text" } } becomes [["a.b", "text"]].
const flatten = (messages, prefix = "") =>
  Object.entries(messages).flatMap(([key, value]) =>
    typeof value === "object"
      ? flatten(value, `${prefix}${key}.`)
      : [[`${prefix}${key}`, value]]
  );
const keys = messages => flatten(messages).map(([key]) => key);

test.each(Object.keys(MESSAGES))("%s has every text", language => {
  expect(keys(MESSAGES[language]).sort()).toEqual(keys(MESSAGES.en).sort());
  for (const [key, text] of flatten(MESSAGES[language])) {
    expect(text, key).toEqual(expect.stringMatching(/\S/));
    // No loose ellipsis, as in "not started ..." or "... turn it on".
    expect(text, key).not.toMatch(/(^|\s)(\.{3}|…)/);
  }
});

test("every theme has a name", () => {
  expect(Object.keys(MESSAGES.en.themeNames)).toEqual(THEMES);
});

test("the interface uses only texts that exist", () => {
  const used = globSync("src/**/*.vue").flatMap(file =>
    [...readFileSync(file, "utf8").matchAll(/\btexts\.(\w+)/g)].map(
      ([, key]) => key
    )
  );
  expect(used).toContain("save");
  expect(used.filter(key => !Object.hasOwn(MESSAGES.en, key))).toEqual([]);
});

test.each([
  [["pt-BR", "en-US"], "pt"],
  [["PT"], "pt"],
  [["en-GB", "pt"], "en"],
  [["es-AR", "pt-PT", "en"], "pt"],
  [["fr", "constructor"], "en"],
  [[], "en"]
])("detects the language of %j", (languages, expected) => {
  expect(detectLanguage(languages)).toBe(expected);
});
