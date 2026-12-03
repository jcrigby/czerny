import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toMidi, nameOf, parseNote, midiToName, spellChord, chordSymbol, voiceChord,
  isBlackKey, CHORD_TYPES, ROOTS
} from '../js/theory.js';

const names = (tones) => tones.map(nameOf).join(' ');

test('note names and MIDI numbers', () => {
  assert.equal(toMidi('C4'), 60);
  assert.equal(toMidi('A0'), 21);
  assert.equal(toMidi('C8'), 108);
  assert.equal(toMidi('Bb3'), 58);
  assert.equal(toMidi('Cb4'), 59);
  assert.equal(toMidi('B#3'), 60);
  assert.equal(midiToName(61), 'C#4');
  assert.equal(midiToName(61, true), 'Db4');
  assert.equal(midiToName(57), 'A3');
  assert.equal(nameOf(parseNote('ebb5')), 'Ebb5');
  assert.throws(() => parseNote('H2'));
});

test('black keys', () => {
  assert.equal(isBlackKey(60), false);
  assert.equal(isBlackKey(61), true);
  assert.equal(isBlackKey(70), true);
  assert.equal(isBlackKey(71), false);
});

test('chord spelling uses the right letters', () => {
  assert.equal(names(spellChord('C', 'maj')), 'C E G');
  assert.equal(names(spellChord('D', 'min')), 'D F A');
  assert.equal(names(spellChord('G', '7')), 'G B D F');
  assert.equal(names(spellChord('Bb', 'maj7')), 'Bb D F A');
  assert.equal(names(spellChord('F#', 'dim')), 'F# A C');
  assert.equal(names(spellChord('C', 'dim7')), 'C Eb Gb Bbb');
  assert.equal(names(spellChord('B', 'aug')), 'B D# F##');
  assert.equal(names(spellChord('E', 'm7b5')), 'E G Bb D');
  assert.equal(names(spellChord('Ab', 'm7')), 'Ab Cb Eb Gb');
});

test('every chord type spells on every root', () => {
  for (const ct of CHORD_TYPES) {
    for (const root of ROOTS) {
      const tones = spellChord(root, ct.id);
      assert.equal(tones.length, ct.tones.length);
      for (const t of tones) assert.ok(Math.abs(t.acc) <= 2, root + ct.id);
    }
  }
});

test('chord symbols', () => {
  assert.equal(chordSymbol('F', 'maj'), 'F');
  assert.equal(chordSymbol('D', 'min'), 'Dm');
  assert.equal(chordSymbol('Bb', 'maj7'), 'Bbmaj7');
});

test('voicing puts the inversion bass lowest', () => {
  const v = voiceChord('C', 'maj', 1, 57);
  assert.equal(names(v), 'E4 G4 C5');
  const w = voiceChord('G', '7', 3, 57);
  assert.equal(names(w), 'F4 G4 B4 D5');
  const x = voiceChord('C', 'dim7', 0, 57);
  assert.deepEqual(x.map(toMidi), [60, 63, 66, 69]);
  assert.equal(nameOf(x[3]), 'Bbb4');
});
