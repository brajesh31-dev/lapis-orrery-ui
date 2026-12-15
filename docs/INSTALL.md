# Installation and integration

Serve the checkout over HTTP, or use `npm ci` then `npm run build` and serve `dist/`. Use the [live gallery](https://brajesh31-dev.github.io/lapis-orrery-ui/) for examples and [GitHub Releases](https://github.com/brajesh31-dev/lapis-orrery-ui/releases) for stable checksummed downloads. Do not load browser ES modules under `file://`.

GitHub Packages and public npm are separate registries. Scope `@brajesh31-dev` to `https://npm.pkg.github.com` and authenticate locally for the GitHub Packages copies. Never commit tokens. Use an umbrella subpath such as `@brajesh31-dev/lapis-orrery-ui/zone-appointment` or the standalone `@brajesh31-dev/lapis-orrery-ui-zone-appointment`, not both when using different versions. For offline installation, download the desired archive, verify its SHA-256 and run `npm install --offline /absolute/path/to/archive.tgz`.

The <code>lapis-change</code> event bubbles for effective user changes. Programmatic property writes are silent; read the current value and render explicitly after writing it. The [interaction guide](INTERACTION.md) documents time-zone accuracy and exact results.
