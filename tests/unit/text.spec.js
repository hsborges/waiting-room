import { expect, test } from "vitest";
import { cleanText, MAX_TEXT_LENGTH } from "@/text";

test.each([
  ["Algorithms", "Algorithms"],
  ["  Back in\n\n5\tminutes\u00a0 ", "Back in 5 minutes"],
  ["<b>Hi</b> & bye", "<b>Hi</b> & bye"],
  [" \n\u00a0", ""],
  ["", ""]
])("cleans %j", (text, expected) => {
  expect(cleanText(text)).toBe(expected);
});

test("limits the length", () => {
  const full = "a".repeat(MAX_TEXT_LENGTH);
  expect(cleanText(full)).toBe(full);
  expect(cleanText(`${full}b`)).toBe(full);
});

test.each(["😀", " b"])("does not leave half of %j at the limit", end => {
  const start = "a".repeat(MAX_TEXT_LENGTH - 1);
  expect(cleanText(start + end)).toBe(start);
});
