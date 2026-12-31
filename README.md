# Little AI

A web game about learning a world you cannot see. It is a new version of [Olivier Georgeon's iOS app](https://github.com/OlivierGeorgeon/IOS-AImergence).

The project is just starting: levels 0 to 14 can be played, their hidden world can be seen in 3D after a win, and the progress is saved in the browser. Hints, the player's own theory and a short prediction challenge help understand each world. A pause menu, settings and help are always at hand. The site opens on a page that presents the game to new visitors. The game is in French and English: it follows the browser, and the language can be changed in the settings.

## Getting started

You need Node 26 and pnpm 12.

```sh
pnpm install
pnpm dev
```

`pnpm check` runs the CI checks. The first time, install the browsers with `pnpm exec playwright install`.

## Read next

- [Rules of the 23 levels](docs/rules.md)
- [Contributing](CONTRIBUTING.md)
- [Security](SECURITY.md)
- [Credits](CREDITS.md)
- [Technical decisions](docs/decisions)

## License

The code is under the [MIT license](LICENSE). Fonts and other files with their own license are listed in the [credits](CREDITS.md).
