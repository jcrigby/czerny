# Instructions for Claude Code

## Project

A small web app for piano theory drills answered over MIDI. Read `docs/SPEC.md` before writing code and `docs/ARCHITECTURE.md` before changing the stack.

## The user

- An experienced embedded Linux engineer (25+ years). Comfortable with code, the command line and diffs. Skip beginner explanations of programming.
- A beginner at piano, restarting from zero. Music-theory terms may need a one-line definition.

## Rules

- Keep it small. This tool must not eat practice time. Build what `docs/SPEC.md` lists and nothing more; put new ideas in `docs/ROADMAP.md`.
- No build step required to run. The app must open as static files in Chrome.
- No heavy frameworks. Plain JavaScript modules, HTML and CSS. VexFlow is the one planned dependency; vendor it into the repo so the app works offline.
- It must run on an old Chromebook: keep the page light and avoid features that need a recent Chrome.
- All documentation in markdown. Never produce .docx.
- Web MIDI needs a secure context: https, localhost, or a local file. Do not design anything that depends on plain http over the LAN.

## Testing

- Web MIDI cannot be exercised in a headless cloud session. Keep the drill logic (question generation, answer checking, scheduling) in pure modules with no DOM or MIDI dependency, and unit-test those.
- Provide an on-screen keyboard or computer-keyboard fallback for input so the app can be tried without a piano attached.
- The MIDI link to the real piano has not been verified yet. See `docs/HARDWARE.md`.

## Layout (proposed)

```
index.html
css/
js/
  midi.js        Web MIDI input, device selection
  theory.js      notes, intervals, chords (pure)
  drills/        one module per drill (pure logic)
  scheduler.js   spaced repetition (pure)
  storage.js     progress persistence, JSON export/import
  ui.js          rendering, VexFlow calls
vendor/          VexFlow
tests/
docs/
```
