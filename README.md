# Lapis Orrery UI

**Three independent browser-native controls in an original blue ceramic observatory.** Compare a single UTC appointment across IANA zones, calculate a shortest turn, or budget complete session blocks. No runtime dependencies or imported art.

| Control | Element | Use |
| --- | --- | --- |
| [Zone Appointment](zone-appointment/README.md) | `<lapis-zone-appointment>` | Compare a fixed UTC instant in two IANA zones, including date boundaries and DST. |
| [Bearing Difference](bearing-difference/README.md) | `<lapis-bearing-difference>` | Find the shorter signed turn between two orientations, including zero and opposite bearings. |
| [Session Slicer](session-slicer/README.md) | `<lapis-session-slicer>` | Fit complete blocks plus between-block gaps within a fixed minute budget. |

![Actual Chromium frames of the repeated New York hour, changing the displayed offset as the shutters travel](docs/visuals/shutter-study.png)

Serve the checkout with `python3 -m http.server 8000 --bind 127.0.0.1`. Open the root or `/zone-appointment/`. Edit the UTC field or choose either local zone. The default appointment falls on the New York 2026 autumn DST transition; moving it one UTC hour forward repeats 01:30 with a different offset.

~~~html
<script type="module" src="./zone-appointment/zone-appointment.js"></script>
<lapis-zone-appointment utc="2026-11-01T05:30Z" first-zone="America/New_York" second-zone="Asia/Kolkata"></lapis-zone-appointment>
~~~

The date is always visible; the toggle only hides the date-shift badges. Relayed outputs operate at minute precision and use the browser's IANA time-zone data. This is not a live astronomical display or calendar integration.

[Interaction and accessibility](docs/INTERACTION.md) · [Local verification](docs/VERIFICATION.md)

No hosted Pages, GitHub release or npm publication is claimed. Use `npm pack ./zone-appointment --ignore-scripts` for an independent local install. The optional umbrella registers all three. Original artwork and code © 2026 Brajesh Kumar, [MIT](LICENSE).
