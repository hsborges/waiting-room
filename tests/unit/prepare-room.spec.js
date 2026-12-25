import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, expect, test } from "vitest";
import { parseLink } from "@/link";

const HOUR = 60 * 60 * 1000;
const inHours = hours => new Date(Date.now() + hours * HOUR).toISOString();

// The skill works in a clean copy of the repository, without node_modules.
const cwd = mkdtempSync(join(tmpdir(), "prepare-room-"));
for (const dir of [".agents", "src"]) {
  cpSync(dir, join(cwd, dir), { recursive: true });
}
afterAll(() => rmSync(cwd, { recursive: true }));

function run(input) {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [".agents/skills/prepare-room/build-link.mjs"],
    { cwd, input: JSON.stringify(input), encoding: "utf8" }
  );
  return { status, stderr, output: status === 0 ? JSON.parse(stdout) : null };
}

test("the link has only the title, subtitle, song and start time", () => {
  const startsAt = inHours(2);
  const { output } = run({
    title: "Q&A #1 $(whoami) 'ação'",
    song: "https://youtu.be/jfKfPfyJRdk?si=tracking",
    startsAt,
    timeZone: "America/Sao_Paulo",
    description: "secret",
    attendees: ["ana@example.com"]
  });
  const { search, searchParams } = new URL(output.link);

  expect([...searchParams.keys()].sort()).toEqual([
    "song",
    "startsAt",
    "subtitle",
    "title"
  ]);
  expect(parseLink(search)).toEqual({
    config: {
      title: "Q&A #1 $(whoami) 'ação'",
      subtitle: "",
      song: "https://www.youtube.com/watch?v=jfKfPfyJRdk"
    },
    timer: { endsAt: Date.parse(startsAt), remaining: null },
    problems: []
  });
  expect(output).not.toHaveProperty("openFrom");
});

test("shows the start in the time zone of the meeting", () => {
  const year = new Date().getFullYear() + 1;
  const { output } = run({
    title: "Class",
    startsAt: `${year}-07-10T14:00-04:00`,
    timeZone: "America/New_York"
  });

  expect(output.start).toMatch(/July 10, .* 2:00:00\sPM EDT$/);
  // 25 hours before.
  expect(output.openFrom).toMatch(/July 9, .* 1:00:00\sPM EDT$/);
  expect(output.link).toContain(`startsAt=${year}-07-10T18%3A00%3A00.000Z`);
});

test.each([
  ["a time without an offset", { startsAt: "2099-03-10T14:00" }, "time zone"],
  ["no time", { startsAt: undefined }, "time zone"],
  ["a time that has passed", { startsAt: inHours(-1) }, "already passed"],
  ["a long title", { title: "a".repeat(101) }, "100 characters"],
  ["another site", { song: "https://example.com/a.mp3" }, "not a YouTube"]
])("fails with %s", (_, fields, problem) => {
  const { status, stderr } = run({
    title: "Class",
    startsAt: inHours(2),
    ...fields
  });

  expect(status).toBe(1);
  expect(stderr).toContain(problem);
});
