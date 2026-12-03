// Note-reading drill: show one note on the grand staff, the user plays that key.
// Pure: no DOM, no MIDI.

import { toMidi, midiToNote, nameOf, isBlackKey, MIDI_LOW, MIDI_HIGH } from '../theory.js';

export const DEFAULT_NOTE_SETTINGS = {
  clef: 'both',      // 'treble', 'bass' or 'both'
  low: 'C3',
  high: 'C5',
  accidentals: false
};

// Middle C and above go on the treble staff, below it on the bass staff.
export function staffFor(midi) {
  return midi >= 60 ? 'treble' : 'bass';
}

function makeItem(note) {
  const midi = toMidi(note);
  const clef = staffFor(midi);
  const name = nameOf(note);
  return {
    id: 'note:' + name,
    drill: 'note',
    type: clef + (note.acc ? ' accidental' : ''),
    label: name,
    note: note,
    midi: midi,
    clef: clef
  };
}

export function notePool(settings) {
  const s = Object.assign({}, DEFAULT_NOTE_SETTINGS, settings);
  // Keep clear of A0 and C8: they are the skip and repeat keys.
  const low = Math.max(toMidi(s.low), MIDI_LOW + 1);
  const high = Math.min(toMidi(s.high), MIDI_HIGH - 1);
  const items = [];
  for (let midi = low; midi <= high; midi++) {
    const clef = staffFor(midi);
    if (s.clef !== 'both' && s.clef !== clef) continue;
    if (!isBlackKey(midi)) {
      items.push(makeItem(midiToNote(midi)));
    } else if (s.accidentals) {
      items.push(makeItem(midiToNote(midi, false)));
      items.push(makeItem(midiToNote(midi, true)));
    }
  }
  return items;
}

// Exact key, octave included.
export function checkNote(item, midi) {
  return item.midi === midi;
}
