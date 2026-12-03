// Notes, spelling and chords. Pure: no DOM, no MIDI.
//
// A spelled note is { letter: 'B', acc: -1, octave: 3 } for B-flat 3.
// acc is the number of semitones from the natural: -2..2.
// Octave follows scientific pitch notation and belongs to the letter,
// so Cb4 is MIDI 59 and B#3 is MIDI 60. Middle C (C4) is MIDI 60.

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const ACC_TEXT = { '-2': 'bb', '-1': 'b', '0': '', '1': '#', '2': '##' };

export const MIDI_LOW = 21;   // A0, lowest piano key
export const MIDI_HIGH = 108; // C8, highest piano key

function mod(n, m) {
  return ((n % m) + m) % m;
}

export function pitchClass(midi) {
  return mod(midi, 12);
}

// "C#4", "Bb3", "Ebb5", "F##2" or, without octave, "Bb".
export function parseNote(text) {
  const m = /^([A-Ga-g])(##|#|bb|b)?(-?\d+)?$/.exec(String(text).trim());
  if (!m) throw new Error('Bad note name: ' + text);
  const letter = m[1].toUpperCase();
  const accText = m[2] || '';
  const acc = { '': 0, '#': 1, '##': 2, b: -1, bb: -2 }[accText];
  const note = { letter: letter, acc: acc };
  if (m[3] !== undefined) {
    note.octave = parseInt(m[3], 10);
  }
  return note;
}

export function spelledPc(note) {
  return mod(LETTER_PC[note.letter] + note.acc, 12);
}

export function toMidi(note) {
  if (typeof note === 'string') note = parseNote(note);
  if (note.octave === undefined) throw new Error('Note has no octave');
  return (note.octave + 1) * 12 + LETTER_PC[note.letter] + note.acc;
}

export function nameOf(note) {
  if (typeof note === 'string') note = parseNote(note);
  const base = note.letter + ACC_TEXT[note.acc];
  return note.octave === undefined ? base : base + note.octave;
}

// Default spelling of a MIDI note: naturals, or sharps / flats for black keys.
export function midiToNote(midi, preferFlats) {
  const pc = pitchClass(midi);
  const octave = Math.floor(midi / 12) - 1;
  const naturals = { 0: 'C', 2: 'D', 4: 'E', 5: 'F', 7: 'G', 9: 'A', 11: 'B' };
  if (naturals[pc]) return { letter: naturals[pc], acc: 0, octave: octave };
  if (preferFlats) {
    return { letter: naturals[pc + 1], acc: -1, octave: octave };
  }
  return { letter: naturals[pc - 1], acc: 1, octave: octave };
}

export function midiToName(midi, preferFlats) {
  return nameOf(midiToNote(midi, preferFlats));
}

export function isBlackKey(midi) {
  return [1, 3, 6, 8, 10].indexOf(pitchClass(midi)) >= 0;
}

// Give a pitch name (no octave) the octave that puts it at the given MIDI note.
export function placeAt(pcNote, midi) {
  const octave = Math.floor((midi - LETTER_PC[pcNote.letter] - pcNote.acc) / 12) - 1;
  return { letter: pcNote.letter, acc: pcNote.acc, octave: octave };
}

// Chord types in the order the spec unlocks them.
// Each tone is [scale degree, semitones above the root]; the degree fixes the
// letter name, so Bbmaj7 spells Bb D F A and Cdim7 spells C Eb Gb Bbb.
export const CHORD_TYPES = [
  { id: 'maj', name: 'major triad', suffix: '', tones: [[1, 0], [3, 4], [5, 7]] },
  { id: 'min', name: 'minor triad', suffix: 'm', tones: [[1, 0], [3, 3], [5, 7]] },
  { id: 'dim', name: 'diminished triad', suffix: 'dim', tones: [[1, 0], [3, 3], [5, 6]] },
  { id: 'aug', name: 'augmented triad', suffix: 'aug', tones: [[1, 0], [3, 4], [5, 8]] },
  { id: '7', name: 'dominant 7th', suffix: '7', tones: [[1, 0], [3, 4], [5, 7], [7, 10]] },
  { id: 'maj7', name: 'major 7th', suffix: 'maj7', tones: [[1, 0], [3, 4], [5, 7], [7, 11]] },
  { id: 'm7', name: 'minor 7th', suffix: 'm7', tones: [[1, 0], [3, 3], [5, 7], [7, 10]] },
  { id: 'm7b5', name: 'half-diminished 7th', suffix: 'm7b5', tones: [[1, 0], [3, 3], [5, 6], [7, 10]] },
  { id: 'dim7', name: 'diminished 7th', suffix: 'dim7', tones: [[1, 0], [3, 3], [5, 6], [7, 9]] }
];

export function chordType(id) {
  for (let i = 0; i < CHORD_TYPES.length; i++) {
    if (CHORD_TYPES[i].id === id) return CHORD_TYPES[i];
  }
  throw new Error('Unknown chord type: ' + id);
}

// Chord roots in the order the spec widens them: C, G, F, then outward
// around the circle of fifths, alternating sharp and flat sides.
export const ROOTS = ['C', 'G', 'F', 'D', 'Bb', 'A', 'Eb', 'E', 'Ab', 'B', 'Db', 'F#'];

// Spelled chord tones, root first, without octaves: [{letter, acc}, ...]
export function spellChord(root, typeId) {
  const r = typeof root === 'string' ? parseNote(root) : root;
  const rootIdx = LETTERS.indexOf(r.letter);
  const rootPc = spelledPc(r);
  return chordType(typeId).tones.map(function (t) {
    const letter = LETTERS[(rootIdx + t[0] - 1) % 7];
    const target = mod(rootPc + t[1], 12);
    let acc = mod(target - LETTER_PC[letter], 12);
    if (acc > 6) acc -= 12;
    return { letter: letter, acc: acc };
  });
}

export function chordSymbol(root, typeId) {
  return root + chordType(typeId).suffix;
}

export const INVERSION_NAMES = ['root position', '1st inversion', '2nd inversion', '3rd inversion'];
const BASS_DEGREE = ['root', '3rd', '5th', '7th'];

export function inversionHint(inversion) {
  return BASS_DEGREE[inversion] + ' in the bass';
}

// A close voicing for showing the answer: the bass note (chord tone number
// `inversion`) at or above `lowestMidi`, the other tones stacked above it.
export function voiceChord(root, typeId, inversion, lowestMidi) {
  const tones = spellChord(root, typeId);
  const ordered = tones.slice(inversion).concat(tones.slice(0, inversion));
  const out = [];
  let prev = lowestMidi - 1;
  ordered.forEach(function (t) {
    let midi = prev + 1;
    while (pitchClass(midi) !== spelledPc(t)) midi++;
    out.push(placeAt(t, midi));
    prev = midi;
  });
  return out;
}
