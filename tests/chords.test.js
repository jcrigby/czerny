import test from 'node:test';
import assert from 'node:assert/strict';
import { chordPool, checkChord, createChordJudge } from '../js/drills/chords.js';
import { toMidi } from '../js/theory.js';

const m = (...names) => names.map(toMidi);
const find = (pool, id) => pool.find((i) => i.id === id);

test('pool size follows types, roots and inversions', () => {
  assert.equal(chordPool({}).length, 3);
  assert.equal(chordPool({ types: ['maj', 'min'], inversions: true }).length, 18);
  assert.equal(chordPool({ types: ['7'], roots: ['G'], inversions: true }).length, 4);
  assert.equal(chordPool({ types: [] }).length, 0);
});

test('root position: any octave, doubling allowed, bass must be the root', () => {
  const c = find(chordPool({}), 'chord:C:maj:0');
  assert.equal(checkChord(c, m('C4', 'E4', 'G4')).correct, true);
  assert.equal(checkChord(c, m('C2', 'G3', 'E5')).correct, true);
  assert.equal(checkChord(c, m('C3', 'G3', 'C4', 'E4')).correct, true);
  const r = checkChord(c, m('E4', 'G4', 'C5'));
  assert.equal(r.correct, false);
  assert.equal(r.wrongBass, true);
});

test('wrong notes are reported', () => {
  const c = find(chordPool({}), 'chord:C:maj:0');
  const r = checkChord(c, m('C4', 'Eb4', 'G4'));
  assert.equal(r.correct, false);
  assert.deepEqual(r.missing, [4]);
  assert.deepEqual(r.extra, [3]);
});

test('inversions check the lowest note', () => {
  const pool = chordPool({ types: ['maj7'], roots: ['Bb'], inversions: true });
  const second = find(pool, 'chord:Bb:maj7:2');
  assert.equal(second.label, 'Bbmaj7 2nd inversion');
  assert.equal(checkChord(second, m('F3', 'A3', 'Bb3', 'D4')).correct, true);
  assert.equal(checkChord(second, m('Bb3', 'D4', 'F4', 'A4')).correct, false);
});

test('judge fires when the held count reaches the chord size', () => {
  const c = find(chordPool({}), 'chord:C:maj:0');
  const j = createChordJudge(c);
  assert.equal(j.noteOn(60), null);
  assert.equal(j.noteOn(64), null);
  const v = j.noteOn(67);
  assert.equal(v.correct, true);
  assert.deepEqual(v.played, [60, 64, 67]);
});

test('judge fires on full release after a short attempt, then resets', () => {
  const c = find(chordPool({}), 'chord:C:maj:0');
  const j = createChordJudge(c);
  j.noteOn(60);
  j.noteOn(64);
  assert.equal(j.noteOff(60), null);
  const v = j.noteOff(64);
  assert.equal(v.correct, false);
  assert.deepEqual(v.detail.missing, [7]);
  // next attempt counts normally
  j.noteOn(48); j.noteOn(52);
  assert.equal(j.noteOn(55).correct, true);
});

test('after a verdict, presses are ignored until all keys are up', () => {
  const c = find(chordPool({}), 'chord:C:maj:0');
  const j = createChordJudge(c);
  j.noteOn(60); j.noteOn(63);
  assert.equal(j.noteOn(67).correct, false);
  assert.equal(j.noteOn(64), null);      // fixing it while still holding does not count
  j.noteOff(63);
  assert.equal(j.noteOff(60), null);
  assert.equal(j.noteOff(67), null);
  assert.equal(j.noteOff(64), null);     // release after a verdict does not judge again
  j.noteOn(60); j.noteOn(64);
  assert.equal(j.noteOn(67).correct, true);
});

test('keys still held from the previous prompt must be released first', () => {
  const g = find(chordPool({}), 'chord:G:maj:0');
  const j = createChordJudge(g, [60, 64, 67]);
  assert.equal(j.noteOn(62), null);
  j.noteOff(60); j.noteOff(64); j.noteOff(67);
  assert.equal(j.noteOff(62), null);
  j.noteOn(55); j.noteOn(59);
  assert.equal(j.noteOn(62).correct, true);
});
