# Zone Appointment

Compare a fixed UTC instant in two IANA zones, including date boundaries and DST.

Value {utc,zones,separators,local}; utc is a UTC minute string; zones contains two supported IANA IDs. Initial attributes utc, first-zone, second-zone, and hide-separators. Local records include zone, date, time, offset, dayShift.

Effective user input emits composed and bubbling `lapis-change`; programmatic writes are silent. Serve the repository over HTTP for the isolated demo. Pack this folder locally until registry publication is verified.
