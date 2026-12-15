# Lapis Orrery architecture

Three standalone browser modules, and one umbrella import list, power the same gallery and isolated demos. Each tool owns its own semantic state; shutters and pointers illustrate rather than store it.

~~~mermaid
flowchart LR
  UTC[One UTC appointment] --> Format[Intl with selected IANA zones]
  Zone[Native zone selectors] --> Format
  Format --> Day[Local date, time and actual offset]
  Day --> Shutter[Staged shutter or reduced-motion snap]
  Heading[Orientation and target] --> Turn[Shortest signed difference]
  Budget[Available minutes, block and gap] --> Fit[Whole sessions and unused minutes]
~~~

The UTC instant is the source of truth. Each IANA zone formats that same instant, so the repeated local clock hour is distinguishable by offset after the fallback transition. Hiding a day-shift badge never hides its calendar date. The geometry and session controls do not modify the appointment or contact any external calendar.

## Compose without synchronizing unrelated state

```mermaid
flowchart LR
  U[UTC minute and zone IDs] --> A[Public appointment value]
  W[Window, block and gap] --> B[Public session value]
  A --> P[Time summary with both offsets]
  B --> Q[Block summary with exact spare minutes]
  P --> C[Printable handoff]
  Q --> C
```

The example imports only the two modules it uses. Each control still owns its state. The wrapper reads public snapshots on <code>lapis-change</code>, keeps the two live summaries distinct, and sends nothing outside the browser.
