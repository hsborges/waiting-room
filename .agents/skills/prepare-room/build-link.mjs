// Reads { title, subtitle, song, startsAt, timeZone } as JSON from the standard
// input. Prints the link and what the app reads from it, or fails with the problems.
import { registerHooks } from "node:module";
import { json } from "node:stream/consumers";

// The app imports its own files with "@/", which only Vite knows. Node removes the
// types by itself. Nothing here may need node_modules.
registerHooks({
  resolve: (specifier, context, next) =>
    next(
      specifier.startsWith("@/")
        ? new URL(`../../../src/${specifier.slice(2)}.ts`, import.meta.url).href
        : specifier,
      context
    )
});
const { buildLink, parseLink } = await import("@/link");
const { MESSAGES } = await import("@/messages");
const { MAX_TIME_LEFT } = await import("@/time");
const { SITE_URL } = await import("../../../src/metadata.mts");

// Any other field, such as the description of an event, is left out.
const {
  title = "",
  subtitle = "",
  song = "",
  startsAt = "",
  timeZone
} = await json(process.stdin);

const start = Date.parse(startsAt);
const openFrom = start - MAX_TIME_LEFT;
// Checked as if it were opened as early as the app accepts: the meeting may be
// further away than that.
const { config, problems } = parseLink(
  new URLSearchParams({ title, subtitle, song, startsAt }),
  Math.max(Date.now(), openFrom)
);

if (problems.length > 0) {
  const { linkProblems } = MESSAGES.en;
  console.error(problems.map(problem => linkProblems[problem]).join("\n"));
  process.exitCode = 1;
} else {
  const format = new Intl.DateTimeFormat("en", {
    dateStyle: "full",
    timeStyle: "long",
    timeZone
  });
  console.log(
    JSON.stringify(
      {
        ...config,
        start: format.format(start),
        timeZone: format.resolvedOptions().timeZone,
        // Only when the link does not work yet.
        ...(openFrom > Date.now() && { openFrom: format.format(openFrom) }),
        link: buildLink(SITE_URL, config, start)
      },
      null,
      2
    )
  );
}
