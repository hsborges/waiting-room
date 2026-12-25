# Meeting Waiting Room

Meeting Waiting Room is a simple application built using [Vue.js](https://vuejs.org/) intended to be used in virtual classes before it starts. Try online on https://hsborges.github.io/waiting-room.

![Screenshot](screenshot.png)

## Development

Use the Node.js version in `.nvmrc` (`nvm use`), then run `yarn install --frozen-lockfile` and `yarn serve` or `yarn build`.
Both scripts set `--openssl-legacy-provider` as a stopgap for webpack 4; it goes away with the migration to Vite ([#25](https://github.com/hsborges/waiting-room/issues/25)).

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details
