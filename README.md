# czerny

Named for Carl Czerny (1791–1857), pupil of Beethoven, teacher of Liszt, and the composer most associated with piano exercises.

Theory drills answered on a real piano over MIDI. The app shows a prompt (a note on the staff, a chord symbol), you play the answer on the keyboard, and it checks what you played.

## Why

Most theory apps are answered by tapping a screen. This one ties the theory to your hands: reading a note or naming a chord only counts when you can find it on the keys.

## Status

Nothing is built yet. The first task is to verify the MIDI link (see `docs/HARDWARE.md`), then build version 1 (see `docs/SPEC.md`).

## How it runs

- A single-page web app in Chrome or Chromium, using the Web MIDI API.
- No backend and no build step needed to run it.
- Target host: an old Chromebook at the piano, with the piano plugged in over USB.

## Documents

| File | Contents |
| --- | --- |
| `CLAUDE.md` | Working instructions for Claude Code sessions in this repo |
| `docs/SPEC.md` | Version 1 scope and behaviour |
| `docs/HARDWARE.md` | Equipment, connections and MIDI link tests |
| `docs/ARCHITECTURE.md` | Stack decisions and the reasons for them |
| `docs/ROADMAP.md` | Drills planned after version 1 |
| `docs/LEARNING_PLAN.md` | The piano study plan the drills support |
