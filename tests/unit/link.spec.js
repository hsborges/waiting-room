import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { buildLink, parseLink } from "@/link";
import { MESSAGES } from "@/messages";
import { MAX_TEXT_LENGTH } from "@/text";
import { MAX_TIME_LEFT } from "@/time";

const NOW = Date.parse("2026-03-10T12:00:00Z");
const VIDEO = "https://www.youtube.com/watch?v=aaaaaaaaaaa";
const LIST = "PLaaaaaaaaaa";
const NO_TIMER = { endsAt: null, remaining: null };

// With the problems as the English interface shows them.
function parse(params) {
  const link = parseLink(params, NOW);
  const { linkProblems } = MESSAGES.en;
  return (
    link && { ...link, problems: link.problems.map(key => linkProblems[key]) }
  );
}

test.each(["", "?", "?utm_source=x&Title=a"])(
  "is null without parameters in %j",
  search => {
    expect(parse(search)).toBeNull();
  }
);

describe("texts", () => {
  test.each([
    ["Algorithms", "Algorithms"],
    ["", ""],
    ["  a\n\tb ", "a b"],
    ["<img src=x onerror=alert(1)>", "<img src=x onerror=alert(1)>"],
    ["a".repeat(MAX_TEXT_LENGTH), "a".repeat(MAX_TEXT_LENGTH)]
  ])("reads %j", (text, expected) => {
    expect(parse({ title: text, subtitle: text })).toEqual({
      config: { title: expected, subtitle: expected },
      problems: []
    });
  });

  test("ignores a long one and keeps the other", () => {
    const { config, problems } = parse({
      title: "a".repeat(MAX_TEXT_LENGTH + 1),
      subtitle: "b"
    });
    expect(config).toEqual({ subtitle: "b" });
    expect(problems).toEqual([
      "Title ignored: it has more than 100 characters."
    ]);
  });

  test("uses the first of a repeated parameter", () => {
    expect(parse("?title=a&title=b").config).toEqual({ title: "a" });
  });
});

describe("song", () => {
  test.each([
    ["https://youtu.be/aaaaaaaaaaa?si=tracker", VIDEO],
    [`${VIDEO}&list=${LIST}&t=5#x`, `${VIDEO}&list=${LIST}`],
    [
      `youtube.com/playlist?list=${LIST}`,
      `https://www.youtube.com/playlist?list=${LIST}`
    ],
    ["", ""]
  ])("reads %j", (song, expected) => {
    expect(parse({ song })).toEqual({
      config: { song: expected },
      problems: []
    });
  });

  test.each([
    "https://example.com/watch?v=aaaaaaaaaaa",
    "https://www.youtube.com.example.com/watch?v=aaaaaaaaaaa",
    "https://www.youtube.com@example.com/watch?v=aaaaaaaaaaa",
    "javascript:alert(1)//youtube.com/watch?v=aaaaaaaaaaa",
    " "
  ])("ignores %j without repeating it", song => {
    expect(parse({ song })).toEqual({
      config: {},
      problems: ["Song ignored: it is not a YouTube video or playlist."]
    });
  });
});

describe("start time", () => {
  test.each([
    "2026-03-10T14:00:00Z",
    "2026-03-10T14:00Z",
    "2026-03-10T14:00:00.000Z",
    "2026-03-10T11:00:00-03:00",
    "2026-03-10T19:30:00+05:30",
    // As it arrives when the "+" is not encoded.
    "2026-03-10T19:30:00 05:30",
    "2026-03-11T04:00:00+14:00"
  ])("reads %s", startsAt => {
    expect(parse({ startsAt })).toEqual({
      config: {},
      timer: { endsAt: Date.parse("2026-03-10T14:00Z"), remaining: null },
      problems: []
    });
  });

  test.each([
    "",
    "2026-03-10T14:00:00",
    "2026-03-10",
    "2026-03-10 14:00Z",
    "2026-02-30T14:00Z",
    "2026-13-10T14:00Z",
    "2026-03-10T25:00Z",
    "2026-03-10T14:00+99:99",
    "2026-03-10T14:00 America/Campo_Grande",
    "20260310T140000Z",
    "14:00",
    `${NOW + 60000}`,
    "Tue, 10 Mar 2026 14:00:00 GMT",
    "2026-03-10T14:00Z\n"
  ])("ignores %j", startsAt => {
    expect(parse({ startsAt })).toEqual({
      config: {},
      timer: NO_TIMER,
      problems: ["Start time ignored: it needs a date, a time and a time zone."]
    });
  });

  test.each([
    [0, "already passed"],
    [-1000, "already passed"],
    [-NOW, "already passed"],
    [1000, null],
    [MAX_TIME_LEFT, null],
    [MAX_TIME_LEFT + 1000, "more than 25 hours away"],
    [Date.parse("9999-12-31T23:59Z") - NOW, "more than 25 hours away"]
  ])("with %d ms left, the problem is %j", (left, problem) => {
    const startsAt = new Date(NOW + left).toISOString();
    const { timer, problems } = parse({ startsAt });
    expect(timer.endsAt).toBe(problem ? null : NOW + left);
    expect(problems).toEqual(problem ? [expect.stringContaining(problem)] : []);
  });
});

describe("created link", () => {
  const BASE = "https://example.com/waiting-room/";
  const open = (config, endsAt) =>
    parseLink(new URL(buildLink(BASE, config, endsAt)).search);

  test("opens the same room", () => {
    const config = { title: "Q&A #1 + 50% 😀", subtitle: "", song: VIDEO };
    const endsAt = Date.now() + 60000;
    expect(buildLink(BASE, config, endsAt).startsWith(`${BASE}?`)).toBe(true);
    expect(open(config, endsAt)).toEqual({
      config,
      timer: { endsAt, remaining: null },
      problems: []
    });
  });

  test.each([null, 0])("has no start time with %j", endsAt => {
    const config = { title: "a", subtitle: "b", song: null };
    expect(open(config, endsAt)).toEqual({
      config: { ...config, song: "" },
      problems: []
    });
  });

  test("is valid with a long text of an earlier version", () => {
    const config = { title: "a".repeat(5000), subtitle: "b", song: "invalid" };
    expect(open(config, null)).toEqual({
      config: { title: "a".repeat(MAX_TEXT_LENGTH), subtitle: "b", song: "" },
      problems: []
    });
  });
});

const examples = [
  ...readFileSync("docs/url-parameters.md", "utf8").matchAll(
    /```text\n(.+)\n```\n\n```json\n([^`]+)```/g
  )
];

test("finds every example of the documentation", () => {
  expect(examples).toHaveLength(3);
});

test.each(examples)(
  "%#: reads the documented link as described",
  (_, link, json) => {
    const { problems, startsAt, ...config } = JSON.parse(json);
    const parsed = parse(new URL(link).search);
    expect(parsed.config).toEqual(config);
    expect(parsed.problems).toEqual(problems);
    expect(parsed.timer?.endsAt ?? undefined).toBe(
      startsAt && Date.parse(startsAt)
    );
  }
);
