# URL parameters

A link can open the waiting room already configured. This is the format, for people and for agents that create links. `src/link.ts` implements it, and the tests open the examples below.

> **Do not put personal or confidential data in a link.** Links stay in the browser history, in chat and e-mail messages and in the logs of the server that hosts the site. Leave out the names of participants, e-mail addresses, meeting links and passwords. Whoever has the link can read everything in it.

## Format

The address is `https://hsborges.github.io/waiting-room/`, with the final slash, followed by `?` and the parameters. All of them are optional.

| Parameter | Value | Limit |
|---|---|---|
| `title` | Plain text. HTML and Markdown appear as typed, and line breaks become spaces | 100 characters (UTF-16 units: most emojis count as 2) |
| `subtitle` | The same as `title` | The same as `title` |
| `startsAt` | The instant when the meeting starts, in ISO 8601: `YYYY-MM-DDTHH:MM`, optional seconds, and `Z` or an offset such as `-03:00`, which is required | In the future, at most 25 hours after the link is opened |
| `song` | Link of a YouTube video or playlist | Only YouTube addresses |

- Encode every value, for example with `encodeURIComponent` or `URLSearchParams`. Without it, a `&` or `#` in a text cuts the value.
- Use the offset of the meeting on its date, not only the name of the time zone. The countdown ends at the same instant for everyone.
- A missing parameter keeps what the person already has in the browser: the saved text and song, and the countdown of the tab. A text that the person never changed appears in the language of their interface.
- A link does not choose the language of the interface, and its texts are never translated.
- An empty `title` shows the default title, in the language of the interface. An empty `subtitle` shows no text and takes no space, and an empty `song` is the song that comes with the app.
- If a parameter is repeated, the first one counts. Unknown parameters are ignored.

## Examples

The first block is the link and the second is what the app reads from it, when it is opened less than 25 hours before the start. The `problems` are the messages of the interface in English; it also has them in Portuguese.

A complete room, starting at 14:00 in a place 3 hours behind UTC:

```text
https://hsborges.github.io/waiting-room/?title=Algorithms%20class&subtitle=Starting%20soon&startsAt=2026-03-10T14%3A00%3A00-03%3A00&song=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DjfKfPfyJRdk
```

```json
{
  "title": "Algorithms class",
  "subtitle": "Starting soon",
  "song": "https://www.youtube.com/watch?v=jfKfPfyJRdk",
  "startsAt": "2026-03-10T17:00:00Z",
  "problems": []
}
```

Only the title and the time, which is 19:30 in a place 2 hours ahead of UTC. The `+` is encoded as `%2B`:

```text
https://hsborges.github.io/waiting-room/?title=Q%26A&startsAt=2026-03-10T19%3A30%2B02%3A00
```

```json
{
  "title": "Q&A",
  "startsAt": "2026-03-10T17:30:00Z",
  "problems": []
}
```

A time without an offset and a song from another site. The title still works:

```text
https://hsborges.github.io/waiting-room/?title=Algorithms%20class&startsAt=2026-03-10T14%3A00&song=https%3A%2F%2Fexample.com%2Fsong.mp3
```

```json
{
  "title": "Algorithms class",
  "problems": [
    "Song ignored: it is not a YouTube video or playlist.",
    "Start time ignored: it needs a date, a time and a time zone."
  ]
}
```

## What happens when a link is opened

- **The saved settings do not change.** The room of the link lasts until its tab is closed, also after a reload, and the start screen offers to save it. _Save_, there or in the settings, replaces the saved settings.
- **An invalid parameter is ignored** with a message on the start screen, and the others still work.
- **`startsAt` replaces the countdown of the tab.** With a time that is invalid, has passed or is more than 25 hours away, the timer stays at `00:00` and a message says why. A link opened too early must be opened again later.
- **The parameters leave the address bar.** Google Analytics and YouTube receive the address of the page, so the app removes the parameters before loading them. To get the link again, use _Share_ on the start screen or _Copy link_ in the settings. A reload keeps the room and what was changed after opening it, such as a paused countdown.
- **The music does not start by itself.** The person turns on the sound.

_Share_, in the menu of the start screen, shares the room on the screen: it opens the sharing of the system or, where the browser has none, copies the link.

_Copy link_, in the settings, copies what the form shows, saved or not, including a default text in the current language, with `startsAt` only while a countdown is running. The rules for the default texts and `startsAt` are the same for _Share_.
