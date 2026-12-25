// The link that configures the room. The format is in docs/url-parameters.md.
import { cleanText, MAX_TEXT_LENGTH } from "@/text";
import { timerUntil } from "@/time";
import { parseYoutubeLink, youtubeLink } from "@/youtube";

const PARAMETERS = ["title", "subtitle", "song", "startsAt"];
// The offset is required: without it, each browser would use its own time zone.
const INSTANT =
  /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;

// NaN when the text is not a valid instant.
function parseInstant(text) {
  // A "+" that was not encoded arrives as a space.
  const instant = text.replace(" ", "+");
  const date = instant.match(INSTANT)?.[1];
  // Date turns February 30 into March 2. toJSON gives null for an invalid date.
  const exists = new Date(date).toJSON()?.startsWith(date);
  return exists ? Date.parse(instant) : Number.NaN;
}

// Reads untrusted parameters, from anything that URLSearchParams accepts. Null
// without any of them; otherwise, only what is valid: the `config` fields, the
// `timer` state if there is a start time, and the problems, as keys of
// `linkProblems` in src/messages.js, which never repeat the received value.
export function parseLink(search, now = Date.now()) {
  const params = new URLSearchParams(search);
  if (!PARAMETERS.some(name => params.has(name))) return null;

  const link = { config: {}, problems: [] };

  for (const name of ["title", "subtitle"]) {
    const text = params.get(name);
    if (text === null) continue;
    if (text.length <= MAX_TEXT_LENGTH) link.config[name] = cleanText(text);
    else link.problems.push(`${name}TooLong`);
  }

  const song = params.get("song");
  const video = parseYoutubeLink(song);
  // Empty is the song that comes with the app.
  if (video || song === "") link.config.song = video ? youtubeLink(video) : "";
  else if (song !== null) link.problems.push("songInvalid");

  const startsAt = params.get("startsAt");
  if (startsAt !== null) {
    const instant = parseInstant(startsAt);
    // Without a countdown, not with the one of another meeting.
    link.timer = timerUntil(instant, now) ?? { endsAt: null, remaining: null };
    if (Number.isNaN(instant)) link.problems.push("startInvalid");
    else if (instant <= now) link.problems.push("startPassed");
    else if (link.timer.endsAt === null) link.problems.push("startTooFar");
  }

  return link;
}

// `endsAt` is null without a running countdown.
export function buildLink(base, { title, subtitle, song }, endsAt) {
  const video = parseYoutubeLink(song);
  const url = new URL(base);
  url.search = new URLSearchParams({
    // Texts saved by earlier versions have no limit.
    title: cleanText(title),
    subtitle: cleanText(subtitle),
    song: video ? youtubeLink(video) : "",
    ...(endsAt > Date.now() && { startsAt: new Date(endsAt).toISOString() })
  });
  return url.href;
}
