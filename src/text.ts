// Of the title and the subtitle, in UTF-16 units, the same as `maxlength`.
export const MAX_TEXT_LENGTH = 100;

// A room without a title looks broken: null, which shows the default one, for a
// title without text. A subtitle can be empty.
export const filledTitle = (title: string | null) =>
  title?.trim() ? title : null;

// Typed or pasted text as a single line within the limit.
export function cleanText(text: string) {
  return (
    text
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, MAX_TEXT_LENGTH)
      // Half of an emoji that the limit cut.
      .replace(/[\uD800-\uDBFF]$/, "")
      .trimEnd()
  );
}
