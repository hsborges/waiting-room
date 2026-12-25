# Meeting Waiting Room

[![check](https://github.com/hsborges/waiting-room/actions/workflows/check.yml/badge.svg?branch=master)](https://github.com/hsborges/waiting-room/actions/workflows/check.yml)
[![Version](https://img.shields.io/github/package-json/v/hsborges/waiting-room)](CHANGELOG.md)
[![License](https://img.shields.io/github/license/hsborges/waiting-room)](LICENSE.md)

> **Em português:** uma sala de espera para aulas, reuniões e outros encontros virtuais, criada em 2020, quando a pandemia de Covid-19 tornou as aulas remotas. Enquanto as pessoas chegam, ou durante um intervalo, a tela compartilhada mostra um título e uma contagem regressiva, com música. É uma instância pública, aberta a qualquer pessoa, que funciona no navegador e sem cadastro: [abra a sala de espera](https://hsborges.github.io/waiting-room/). Para rodar localmente, veja os comandos em [Development](#development). O app está em português e inglês; o restante desta página, em inglês.

A waiting room for virtual meetings and classes. While people arrive, or during a break, the shared screen shows what is happening and how long until it starts, with background music, instead of staying empty.

**[Open the waiting room](https://hsborges.github.io/waiting-room/)**: a public instance, open to anyone. It runs in the browser, with nothing to install and no account.

![Waiting room with the title "Welcome, everyone!", the subtitle "We will start in a few minutes" and the countdown at 04:59, in white on a dark background](docs/screenshot.webp)

## Why it exists

In 2020, the Covid-19 pandemic forced classes to move online. So that academic activities would not stop, official resolutions allowed remote classes, and everyone could keep learning from home, through communication tools such as Google Meet.

In those classes, students were more easily distracted in the minutes before the start and during occasional breaks. The waiting room was created for those idle moments: a more inviting environment, in which students know at all times what is happening and how long until the class starts or resumes.

## How it works

**Before the meeting, you prepare the room.** Click the gear in the top right corner and write a title and a subtitle, to say what the meeting is and what comes next. Choose one of the four themes and the music: the track that comes with the app, or a YouTube video or playlist, whose player can stay on the screen and be moved and resized. What you save stays in your own browser for the next meeting.

**While people arrive, the room keeps them informed.** Click the stopwatch next to the countdown and choose a duration, of up to 25 hours, or a start time. Click the speaker to turn on the music, which is off at first, and set its volume. Then share your screen in the meeting, with audio, so that everyone hears it. The screen stays on during the countdown, where the browser allows it, and in full screen the controls hide while nobody uses them. When the time is up, the room says "Starting now".

**During a break, the same screen says when to come back.** Click the subtitle to change it in place, and start another countdown, with shortcuts for 5, 10 and 15 minutes. You can pause it, and reloading the page keeps it, but closing the tab discards it.

## Open to anyone

The idea proved useful beyond the pandemic, as remote meetings became more and more common. That is why the [published site](https://hsborges.github.io/waiting-room/) is more than a demo: it is a public instance, for anyone to use in a class, a work meeting, a webinar or any other online gathering.

The interface is in English and Portuguese: it follows the browser, and _Language_, in the settings, changes it. The controls work with the keyboard alone and have names for screen readers, and a guided tour presents the room on the first visit. The app can be installed and, after that visit, opens without a connection. Offline, only YouTube stops working, but the track that comes with the app needs to have played once before.

## Share a room by link

_Share_, on the start screen, and _Copy link_, in the settings, give a link that opens the room with the same texts, song and countdown, but not the theme. Opening it does not change the settings saved in the browser. You can also write one. This opens the room of the image above, without the countdown:

[`https://hsborges.github.io/waiting-room/?title=Welcome%2C%20everyone!&subtitle=We%20will%20start%20in%20a%20few%20minutes`](https://hsborges.github.io/waiting-room/?title=Welcome%2C%20everyone!&subtitle=We%20will%20start%20in%20a%20few%20minutes)

A link can also have a start time, which works in the 25 hours before the meeting. All the parameters, their limits and more examples are in [`docs/url-parameters.md`](docs/url-parameters.md).

> **Do not put personal or confidential data in a link.** Links stay in browser histories, messages and server logs, and whoever has one can read everything in it.

An AI agent can prepare the room for you. Any agent can write a link from that document, because it is only an address, with no API, account or key. An agent opened in a copy of this repository, with Node.js in the version from [`.nvmrc`](.nvmrc), also has the [`prepare-room`](.agents/skills/prepare-room/SKILL.md) skill. Ask it, for example, to "prepare the waiting room for my next class": it takes the title and time from you or from a calendar connected to it, shows you the content first and does not send the link to anyone.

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

## Contributing

Pull requests are welcome. [`CONTRIBUTING.md`](CONTRIBUTING.md) shows the way from the issue to the merge, and [`AGENTS.md`](AGENTS.md) has the project rules, for people and agents.

Agents contribute by the same flow, with [skills](.agents/skills/) for its steps: `resolve-issue` takes an issue to an open pull request, `review-pr` reviews one, and `lighthouse` measures SEO and performance. Every pull request needs the approval of an agent that did not write it, as [`docs/agent-review.md`](docs/agent-review.md) describes.

## Security

Found a vulnerability? Do not open an issue: follow [`SECURITY.md`](SECURITY.md).

## License

[MIT](LICENSE.md).
