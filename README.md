# Meeting Waiting Room

[![check](https://github.com/hsborges/waiting-room/actions/workflows/check.yml/badge.svg?branch=master)](https://github.com/hsborges/waiting-room/actions/workflows/check.yml)
[![Version](https://img.shields.io/github/package-json/v/hsborges/waiting-room)](CHANGELOG.md)
[![License](https://img.shields.io/github/license/hsborges/waiting-room)](LICENSE.md)

> **Em português:** uma sala de espera para reuniões e aulas virtuais. Compartilhe a tela com um título, uma contagem regressiva e música enquanto as pessoas chegam. Funciona no navegador, sem cadastro: [abra a demonstração](https://hsborges.github.io/waiting-room/). Para rodar localmente, veja os comandos em [Development](#development). O app está em português e inglês; o restante desta página, em inglês.

A waiting room for virtual meetings and classes. People who arrive early see, on the shared screen, the name of the meeting and how long until it starts, with background music, instead of an empty screen.

**[Open the demo](https://hsborges.github.io/waiting-room/)**: it runs in the browser, with nothing to install and no account.

![Waiting room with the title "Algorithms class", the subtitle "Starting in a few minutes" and the countdown at 04:59, in white on a dark background](screenshot.webp)

## Features

- Editable title and subtitle.
- Countdown by duration, of up to 25 hours, or to a start time, with pause. At the end, the screen says "Starting now".
- Looping background music: the track that comes with the app, or a YouTube video or playlist.
- Volume control and an optional on-screen YouTube player, which can be moved and resized.
- The screen stays on during the countdown, where the browser allows it.
- Full screen, where the controls hide while nobody uses them.
- Four themes, with different backgrounds.
- Texts, music, theme and language saved in your own browser.
- Interface in English and Portuguese: it follows the browser, and _Language_, in the settings, changes it.
- Links that open the room with your texts, song and start time.
- Controls that work with the keyboard alone and have names for screen readers.
- Guided tour on the first visit.
- Installable, and opens without a connection after the first visit.

## How to use

1. Open the [demo](https://hsborges.github.io/waiting-room/), which runs the latest published version.
2. Click the gear in the top right corner, fill in _Title_, _Subtitle_ and, if you want, _Song_, choose a _Theme_, and click _Save_. The house icon takes you back to the room.
3. Click the stopwatch next to the countdown, enter a duration or choose _Start time_, and confirm. The start time uses the time zone of your device; a time that has already passed today counts down to tomorrow.
4. Click the speaker to turn on the sound, which starts off.
5. Share your screen in the meeting, with audio if you are using music.

Good to know:

- In _Song_, paste the link of a YouTube video or playlist. The `watch`, `youtu.be`, `shorts`, `embed`, `live` and `playlist` formats work, with or without `https://`.
- You can also click the title or subtitle and edit it in place. Enter or clicking elsewhere saves the change, and Esc cancels it. To leave the subtitle empty, or to fill it again, use the settings. An empty title becomes the default one.
- Without a connection, everything works except YouTube; the track that comes with the app needs to have played once before. A new version never interrupts a countdown: when one is ready, _Update_ appears in the settings.
- Reloading the page keeps the countdown, running or paused. Each tab has its own countdown, and closing the tab discards it.

### Links that open a room

_Share_, in the menu of the start screen, and _Copy link_, in the settings, give a link that opens the room with the same texts, song and countdown, but not the theme. Opening it does not change the settings saved in the browser. You can also write one:

- [`https://hsborges.github.io/waiting-room/?title=Algorithms%20class&subtitle=Starting%20soon`](https://hsborges.github.io/waiting-room/?title=Algorithms%20class&subtitle=Starting%20soon) opens a room with the title "Algorithms class" and the subtitle "Starting soon".
- Adding `&startsAt=2026-03-10T14%3A00-03%3A00` to it also counts down to 14:00 on March 10, 2026, in a place 3 hours behind UTC. This works only in the 25 hours before that time; at any other time, the countdown stays at `00:00` and a message says why. Use the date of your meeting.

> **Do not put personal or confidential data in a link.** Links stay in browser histories, messages and server logs, and whoever has one can read everything in it.

All the parameters, their limits and more examples are in [`docs/url-parameters.md`](docs/url-parameters.md).

### With an AI agent

- **Any agent** can write a link from [`docs/url-parameters.md`](docs/url-parameters.md): it is only an address, with no API, account or key.
- **An agent opened in a copy of this repository**, with Node.js in the version from [`.nvmrc`](.nvmrc), has the [`prepare-room`](.agents/skills/prepare-room/SKILL.md) skill. Ask it, for example, to "prepare the waiting room for my next class": it takes the title and time from you or from a calendar connected to it, shows you the content first and does not send the link to anyone.

## Development

Requirements: Git, [Node.js](https://nodejs.org/) in the version from [`.nvmrc`](.nvmrc) and [Yarn 1](https://classic.yarnpkg.com/) (`npm install --global yarn`).

```sh
git clone https://github.com/hsborges/waiting-room.git
cd waiting-room
yarn install --frozen-lockfile
yarn serve
```

Open the address that the command prints, <http://localhost:5173> by default. The page updates when the code changes.

To validate a change with the same command that CI runs (lint, types, unit tests, build and browser tests):

```sh
yarn playwright install --only-shell chromium # once, and again after a Playwright update
yarn run check
```

The app is a static site, with no backend, in [TypeScript](https://www.typescriptlang.org/), built with [Vue 3](https://vuejs.org/), [Vue Router](https://router.vuejs.org/), [Pinia](https://pinia.vuejs.org/) and [Vite](https://vite.dev/). [Biome](https://biomejs.dev/) checks the code, and [Vitest](https://vitest.dev/) and [Playwright](https://playwright.dev/) test it. The architecture and the other commands are in [`AGENTS.md`](AGENTS.md).

### Google Analytics

It is optional and disabled by default: without an ID, nothing is loaded from or sent to Google Analytics.

- **On the published site:** create a repository variable named `ANALYTICS_ID` (_Settings > Secrets and variables > Actions > Variables_) with a GA4 measurement ID (`G-XXXXXXXXXX`). It takes effect on the next deploy.
- **In local builds:** set `VITE_ANALYTICS`.

With an ID, each page load sends a page view to Google (page address and title, language, screen size, browser and operating system) and stores the `_ga` and `_ga_<ID>` cookies, which tell visitors and sessions apart. A note in the footer tells visitors about them. The settings of the Google Analytics property may enable further events.

## Contributing

Pull requests are welcome. [`CONTRIBUTING.md`](CONTRIBUTING.md) shows the way from the issue to the merge, and [`AGENTS.md`](AGENTS.md) has the project rules, for people and agents.

Agents contribute by the same flow, with [skills](.agents/skills/) for its steps: `resolve-issue` takes an issue to an open pull request, `review-pr` reviews one, and `lighthouse` measures SEO and performance. Every pull request needs the approval of an agent that did not write it, as [`docs/agent-review.md`](docs/agent-review.md) describes.

## Security

Found a vulnerability? Do not open an issue: follow [`SECURITY.md`](SECURITY.md).

## License

[MIT](LICENSE.md).
