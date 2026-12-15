# Lapis Orrery UI

**Three independent browser-native controls in an original blue ceramic observatory.** Compare a single UTC appointment across IANA zones, calculate a shortest turn, or budget complete session blocks. No runtime dependencies or imported art.

[🎛️ Live gallery](https://brajesh31-dev.github.io/lapis-orrery-ui/) · [Architecture](docs/ARCHITECTURE.md) · [Accessibility](ACCESSIBILITY.md) · [Release guide](RELEASE.md) · [🗒️ Observatory handoff card](https://brajesh31-dev.github.io/lapis-orrery-ui/examples/observatory-card/)

## Contents

- [Controls](#controls)
- [Quickstart](#quickstart)
- [Install from GitHub Packages](#install-from-github-packages)
- [Observatory handoff card](#observatory-handoff-card)
- [Documentation](#documentation)
- [Interaction and accessibility](docs/INTERACTION.md)
- [Artwork notice](NOTICE)

## Controls

| Control | Element | Use |
| --- | --- | --- |
| [Zone Appointment](zone-appointment/README.md) | `<lapis-zone-appointment>` | Compare a fixed UTC instant in two IANA zones, including date boundaries and DST. |
| [Bearing Difference](bearing-difference/README.md) | `<lapis-bearing-difference>` | Find the shorter signed turn between two orientations, including zero and opposite bearings. |
| [Session Slicer](session-slicer/README.md) | `<lapis-session-slicer>` | Fit complete blocks plus between-block gaps within a fixed minute budget. |

![Actual Chromium frames of the repeated New York hour, changing the displayed offset as the shutters travel](docs/visuals/shutter-study.png)

## Quickstart

Serve the checkout with `python3 -m http.server 8000 --bind 127.0.0.1`. Open the root or `/zone-appointment/`. Edit the UTC field or choose either local zone. The default appointment falls on the New York 2026 autumn DST transition; moving it one UTC hour forward repeats 01:30 with a different offset.

~~~html
<script type="module" src="./zone-appointment/zone-appointment.js"></script>
<lapis-zone-appointment utc="2026-11-01T05:30Z" first-zone="America/New_York" second-zone="Asia/Kolkata"></lapis-zone-appointment>
~~~

The date is always visible; the toggle only hides the date-shift badges. Relayed outputs operate at minute precision and use the browser's IANA time-zone data. This is not a live astronomical display or calendar integration.

[Interaction and accessibility](docs/INTERACTION.md) · [Local verification](docs/VERIFICATION.md)

Use `npm pack ./zone-appointment --ignore-scripts` for an independent offline archive.

## Observatory handoff card

Compare the same UTC instant in two zones and plan an independent set of complete work blocks. The [printable example](examples/observatory-card/index.html) keeps both local dates and numeric offsets. Try changing the default UTC time from 05:30 to 06:30 on November 1, 2026: New York stays at 01:30, but the offset changes from GMT−4 to GMT−5. The work estimate does not move.

## Install from GitHub Packages

Authenticate the GitHub Packages registry for `@brajesh31-dev`, then import the installed module in the browser:

~~~sh
npm install @brajesh31-dev/lapis-orrery-ui-zone-appointment
npm install @brajesh31-dev/lapis-orrery-ui-bearing-difference
npm install @brajesh31-dev/lapis-orrery-ui-session-slicer
~~~

The umbrella `@brajesh31-dev/lapis-orrery-ui` registers all three. These names do not imply public npm publication. Original artwork and code © 2026 Brajesh Kumar, [MIT](LICENSE).

## Documentation

| Guide | What it covers |
| --- | --- |
| [Observatory notes](docs/OBSERVATORY-NOTES.md) | Repeated hours, shortest turns and exact whole-block budgets |
| [Installation](docs/INSTALL.md) | Browser hosting, registry and offline archives |
| [Interaction](docs/INTERACTION.md) · [Architecture](docs/ARCHITECTURE.md) | Public event behavior and what owns each state |
| [Verification](docs/VERIFICATION.md) | Browser, offline package and exact hosted checks |
| [Support](SUPPORT.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) | Reproduction, community standards and private reports |
