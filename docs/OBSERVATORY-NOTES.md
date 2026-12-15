# Working with the observatory controls

## One instant, two clocks

On November 1, 2026, the default 05:30 UTC has a New York record of 01:30 GMT−4 and a Kolkata record of 11:00 GMT+5:30. One UTC hour later, New York is at **01:30 GMT−5** and Kolkata is at **12:00 GMT+5:30**. The wall time alone is ambiguous; keep the date, zone ID and UTC offset together. The application uses the browser's time-zone data, not a hard-coded table of daylight saving dates.

The inputs represent explicit UTC minutes; there is no reverse conversion from an ambiguous local time. The [handoff card](../examples/observatory-card/index.html) prints the two local records with their offsets and does not create a calendar event.

## Whole blocks, not effort estimates

Three 25-minute blocks in a 90-minute window with 5-minute gaps take **85 minutes**, leaving **5 spare**. Only the two gaps between blocks count, not a trailing gap. The illustration is approximate in five-minute cells, but the exact output is authoritative. Changing the window does not move the appointment.

## Short turns and ties

The geometry tool compares orientations as a rotation, not as a linear subtraction. To go from 315° to 30°, the shorter turn is 75° clockwise. Exactly opposite bearings are equally far either way; the component consistently reports that tie clockwise. The instrument is a geometry demonstration, not a navigation tool. See [the interaction contract](INTERACTION.md) for setter and event behavior.
