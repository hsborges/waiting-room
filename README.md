# Meeting Waiting Room

Meeting Waiting Room is a simple application built using [Vue.js](https://vuejs.org/) intended to be used in virtual classes before it starts. Try online on https://hsborges.github.io/waiting-room.

![Screenshot](screenshot.png)

## Development

Use the Node.js version in `.nvmrc` (`nvm use`), then run `yarn install --frozen-lockfile` and `yarn serve` or `yarn build`.
Both scripts set `--openssl-legacy-provider` as a stopgap for webpack 4; it goes away with the migration to Vite ([#25](https://github.com/hsborges/waiting-room/issues/25)).

## Analytics

Google Analytics is optional and disabled by default. To enable it on the published site, create a repository variable named `ANALYTICS_ID` (_Settings > Secrets and variables > Actions > Variables_) with a GA4 measurement ID (`G-XXXXXXXXXX`); it takes effect on the next deploy. For local builds, set `VUE_APP_ANALYTICS` instead.

When the ID is empty, nothing is loaded from or sent to Google Analytics. When it is set, each page load sends a page view to Google (page address and title, language, screen size, browser and operating system) and stores the `_ga` and `_ga_<ID>` cookies to tell visitors and sessions apart; a short note in the footer tells visitors about them. Settings of the Google Analytics property may enable further events.

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details
