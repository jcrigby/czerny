# Version 1 specification

## Screens

### 1. MIDI setup

- List the available MIDI inputs and let the user pick one. Remember the choice.
- Show a live readout of the notes being pressed, so the link can be confirmed.
- If Web MIDI is unavailable or permission is denied, say so plainly and offer the on-screen keyboard fallback.

### 2. Note-reading drill

- Show one note on the grand staff (treble or bass clef).
- The user presses that key. The octave must match.
- Settings: clef (treble, bass, both), range (default: C3 to C5, widening later), accidentals on or off (default off).

### 3. Chord drill

- Show a chord symbol, for example `F`, `Dm`, `G7`, `Bbmaj7`, with either "root position" or a named inversion.
- The user holds the notes together. Check pitch classes; for inversions also check that the lowest note is correct. Any octave is accepted.
- Evaluate when the number of held notes matches the chord size, or when all keys are released after an attempt.
- Chord types, unlocked in this order: major triad, minor triad, diminished triad, augmented triad, dominant 7th, major 7th, minor 7th, half-diminished 7th, diminished 7th.
- Settings: which chord types are active, which keys (default: C, G and F, widening around the circle of fifths), inversions on or off.

### 4. Session summary

- Accuracy and median response time, per drill and per item type.
- The items missed most this session.

## Behaviour common to all drills

- **Feedback:** immediate right or wrong. After a miss, show the correct answer on the staff and wait for the user to play it correctly before moving on.
- **Timing:** record the time from prompt to correct answer.
- **Scheduling:** simple spaced repetition. Missed and slow items return sooner; fast, correct items return later. A Leitner box system is enough.
- **Piano-only control:** the lowest key (A0, MIDI 21) skips the current item; the highest key (C8, MIDI 108) repeats the last one. No mouse or keyboard needed during a drill.
- **Session length:** a fixed number of items (default 20) or a time limit (default 5 minutes), then the summary.

## Storage

- Progress in browser storage, wrapped in try/catch.
- Export and import as a JSON file, so progress survives a cleared browser or a change of machine.

## Out of scope for version 1

Everything in `docs/ROADMAP.md`: ii–V–I drills, scales, intervals, rhythm, sight-reading, audio output, accounts, sync.

## Acceptance checks

- Opens as static files in Chrome with no build step.
- Works with no network connection after first load.
- A full note-reading session and a full chord session can be completed from the piano alone.
- Drill logic and scheduler have unit tests that pass without a browser.
