// Chord drill: show a chord symbol and an inversion, the user holds the notes.
// Pure: no DOM, no MIDI.

import {
  CHORD_TYPES, spellChord, chordSymbol, spelledPc, pitchClass, nameOf,
  INVERSION_NAMES
} from '../theory.js';

export const DEFAULT_CHORD_SETTINGS = {
  types: ['maj'],
  roots: ['C', 'G', 'F'],
  inversions: false
};

export function chordPool(settings) {
  const s = Object.assign({}, DEFAULT_CHORD_SETTINGS, settings);
  const items = [];
  CHORD_TYPES.forEach(function (ct) {
    if (s.types.indexOf(ct.id) < 0) return;
    s.roots.forEach(function (root) {
      const tones = spellChord(root, ct.id);
      const count = s.inversions ? tones.length : 1;
      for (let inv = 0; inv < count; inv++) {
        items.push({
          id: 'chord:' + root + ':' + ct.id + ':' + inv,
          drill: 'chord',
          type: ct.id,
          label: chordSymbol(root, ct.id) + (inv ? ' ' + INVERSION_NAMES[inv] : ''),
          root: root,
          chordType: ct.id,
          inversion: inv,
          symbol: chordSymbol(root, ct.id),
          size: tones.length,
          tones: tones.map(nameOf),
          pcs: tones.map(spelledPc),
          bassPc: spelledPc(tones[inv])
        });
      }
    });
  });
  return items;
}

// Check a set of MIDI notes against a chord item.
// Pitch classes must match exactly (any octave, doubling allowed) and the
// lowest note must be the chord tone the inversion puts in the bass.
// Returns { correct, missing: [pc], extra: [pc], wrongBass: bool }.
export function checkChord(item, midis) {
  const played = {};
  let lowest = Infinity;
  midis.forEach(function (m) {
    played[pitchClass(m)] = true;
    if (m < lowest) lowest = m;
  });
  const missing = item.pcs.filter(function (pc) { return !played[pc]; });
  const extra = Object.keys(played).map(Number).filter(function (pc) {
    return item.pcs.indexOf(pc) < 0;
  });
  const wrongBass = midis.length > 0 && pitchClass(lowest) !== item.bassPc;
  return {
    correct: midis.length > 0 && missing.length === 0 && extra.length === 0 && !wrongBass,
    missing: missing,
    extra: extra,
    wrongBass: wrongBass
  };
}

// Tracks key presses for one chord prompt and decides when to judge.
// An attempt is judged when the number of held keys reaches the chord size,
// or when every key is released after an attempt that never got that far.
// After a verdict, further presses are ignored until all keys are up.
//
// Keys still down from the previous prompt (`alreadyHeld`) must all be
// released before the first attempt counts.
//
// noteOn / noteOff return null, or { correct, played: [midi], detail }.
export function createChordJudge(item, alreadyHeld) {
  const held = {};
  let heldCount = 0;
  let attempt = [];   // every key pressed during this attempt
  (alreadyHeld || []).forEach(function (m) {
    if (!held[m]) { held[m] = true; heldCount++; }
  });
  let judged = heldCount > 0;

  function judge(midis) {
    judged = true;
    const sorted = midis.slice().sort(function (a, b) { return a - b; });
    const detail = checkChord(item, sorted);
    return { correct: detail.correct, played: sorted, detail: detail };
  }

  return {
    noteOn: function (midi) {
      if (held[midi]) return null;
      held[midi] = true;
      heldCount++;
      if (judged) return null;
      if (attempt.indexOf(midi) < 0) attempt.push(midi);
      if (heldCount === item.size) {
        return judge(Object.keys(held).map(Number));
      }
      return null;
    },
    noteOff: function (midi) {
      if (!held[midi]) return null;
      delete held[midi];
      heldCount--;
      if (heldCount > 0) return null;
      const wasJudged = judged;
      const pressed = attempt;
      attempt = [];
      let result = null;
      if (!wasJudged && pressed.length > 0) result = judge(pressed);
      judged = false;
      return result;
    },
    held: function () {
      return Object.keys(held).map(Number).sort(function (a, b) { return a - b; });
    }
  };
}
