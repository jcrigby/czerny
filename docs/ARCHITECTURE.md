# Architecture decisions

## Web app, not a native Linux program

- Runs unchanged on the Chromebook, the Linux desktop, or a tablet later.
- Web MIDI gives device input with no drivers or packaging.
- Notation rendering is easy in a browser and awkward natively.

## Web MIDI API for input

- Supported in Chrome and Chromium on ChromeOS and Linux.
- Requires a secure context: https, `localhost`, or a local file. Plain http from a LAN address is blocked.
- Request access without sysex; it is not needed and avoids a stronger permission prompt.

## VexFlow for notation

- Draws staves, clefs, notes and accidentals to SVG or canvas.
- Vendor it into `vendor/` so the app works offline and never depends on a CDN.

## No backend in version 1

- Progress lives in browser storage with JSON export and import.
- Nothing to host, secure or keep running.

## No build step

- Plain ES modules loaded from `index.html`.
- A dev-only test runner is fine, provided the app itself runs as static files.

## Pure logic separated from I/O

- `theory.js`, the drill modules and `scheduler.js` take and return plain data, with no DOM or MIDI access.
- This lets them be unit-tested in a cloud session where no MIDI device exists.

## Hosting options

1. Open `index.html` as a local file on the Chromebook.
2. GitHub Pages from this repo, which provides https for free.
3. `python3 -m http.server` on the same machine, reached as `localhost`.

GitHub Pages is the likely default: one URL, https, and updates on every push.

## Data model (sketch)

```
Item      { id, drill, params }            e.g. { drill: "chord", root: "D", type: "m7", inversion: 0 }
Progress  { itemId, box, due, attempts, correct, medianMs }
Session   { startedAt, drill, results: [{ itemId, correct, ms }] }
```
